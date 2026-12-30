import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";

const admin = "11111111-1111-4111-8111-111111111111";
const customer = "22222222-2222-4222-8222-222222222222";
const product = "33333333-3333-4333-8333-333333333333";
const key = "44444444-4444-4444-8444-444444444444";

test("database permissions, admin preservation and checkout transactions", async (t) => {
  const db = new PGlite();
  try {
    await db.exec(`
      create role anon; create role authenticated; create role service_role bypassrls;
      create schema auth;
      create table auth.users(id uuid primary key,email text,raw_user_meta_data jsonb default '{}');
      create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
      create function auth.role() returns text language sql stable as $$ select nullif(current_setting('request.jwt.claim.role',true),'') $$;
      grant usage on schema public,auth to anon,authenticated,service_role;
      alter default privileges in schema public grant all on tables to anon,authenticated,service_role;
    `);
    await db.exec(await readFile("supabase/schema.sql", "utf8"));
    await db.query(
      `insert into auth.users(id,email) values($1,'vivekganwal2004@gmail.com'),($2,'customer@example.test')`,
      [admin, customer],
    );
    const migration = await readFile(
      "supabase/migrations/202612300001_booking_and_leads.sql",
      "utf8",
    );
    await db.exec(migration);
    await db.exec(migration);
    await t.test(
      "migration is repeatable and keeps the requested admin",
      async () => {
        const result = await db.query<{ is_admin: boolean }>(
          `select is_admin from profiles where id=$1`,
          [admin],
        );
        assert.equal(result.rows[0].is_admin, true);
      },
    );
    await db.query(
      `insert into adventures(id,slug,title,price,currency,is_active) values($1,'test-flight','Test Flight',1000,'INR',true)`,
      [product],
    );
    await db.query(
      `insert into cart_items(user_id,item_type,item_id,item_slug,item_name,unit_price,currency,quantity) values($1,'adventure',$2,'test-flight','Old name',1,'USD',2)`,
      [customer, product],
    );
    const asCustomer = async () => {
      await db.exec(
        `set role authenticated; set request.jwt.claim.role='authenticated'; set request.jwt.claim.sub='${customer}';`,
      );
    };
    const asServer = async () => {
      await db.exec(`reset role; set request.jwt.claim.role='service_role';`);
    };
    await asCustomer();
    await t.test(
      "customers cannot modify prices, grant themselves admin or forge paid orders",
      async () => {
        await assert.rejects(
          db.exec(`update cart_items set unit_price=1`),
          /permission denied/,
        );
        await assert.rejects(
          db.exec(`update profiles set is_admin=true`),
          /permission denied/,
        );
        await assert.rejects(
          db.query(
            `insert into orders(user_id,order_number,status) values($1,'FORGED','paid')`,
            [customer],
          ),
          /permission denied/,
        );
        await assert.rejects(
          db.query(`select begin_checkout($1,$2)`, [customer, key]),
          /permission denied/,
        );
      },
    );
    await t.test(
      "quantity updates work but invalid quantities are rejected",
      async () => {
        await db.exec(`update cart_items set quantity=2`);
        await assert.rejects(
          db.exec(`update cart_items set quantity=0`),
          /cart_quantity_valid/,
        );
      },
    );
    await t.test(
      "customers cannot read another profile or submit directly into lead tables",
      async () => {
        const rows = await db.query(`select id from profiles`);
        assert.equal(rows.rows.length, 1);
        await assert.rejects(
          db.exec(
            `insert into newsletter_subscriptions(email) values('x@example.test')`,
          ),
          /permission denied/,
        );
      },
    );
    await asServer();
    let orderId = "";
    await t.test(
      "checkout uses current prices and currency, and retries reuse the snapshot",
      async () => {
        const result = await db.query<{
          o: { id: string; total_amount: number; currency: string };
        }>(`select begin_checkout($1,$2) as o`, [customer, key]);
        const order = result.rows[0].o;
        orderId = order.id;
        assert.equal(Number(order.total_amount), 2000);
        assert.equal(order.currency, "INR");
        const again = await db.query<{ o: { id: string } }>(
          `select begin_checkout($1,$2) as o`,
          [customer, key],
        );
        assert.equal(again.rows[0].o.id, orderId);
        assert.equal(
          (
            await db.query(`select * from order_items where order_id=$1`, [
              orderId,
            ])
          ).rows.length,
          1,
        );
      },
    );
    await t.test(
      "inactive products reject the whole transaction without orphan orders",
      async () => {
        await db.exec(`update adventures set is_active=false`);
        await assert.rejects(
          db.query(`select begin_checkout($1,gen_random_uuid())`, [customer]),
          /Product unavailable/,
        );
        assert.equal((await db.query(`select * from orders`)).rows.length, 1);
        await db.exec(`update adventures set is_active=true`);
      },
    );
    await t.test(
      "mixed currencies fail atomically and package title mapping uses name",
      async () => {
        await db.exec(
          `insert into packages(id,slug,name,price,currency,is_active) values('55555555-5555-4555-8555-555555555555','test-package','Test Package',500,'USD',true)`,
        );
        await db.query(
          `insert into cart_items(user_id,item_type,item_id,item_slug,item_name,unit_price,currency,quantity) values($1,'package','55555555-5555-4555-8555-555555555555','test-package','Old package',1,'INR',1)`,
          [customer],
        );
        await assert.rejects(
          db.query(`select begin_checkout($1,gen_random_uuid())`, [customer]),
          /Mixed currencies/,
        );
        assert.equal((await db.query(`select * from orders`)).rows.length, 1);
        await db.exec(`update packages set currency='INR'`);
        const snapshot = await db.query<{
          o: { id: string; total_amount: number };
        }>(`select begin_checkout($1,gen_random_uuid()) as o`, [customer]);
        assert.equal(Number(snapshot.rows[0].o.total_amount), 2500);
        const items = await db.query<{ item_name: string }>(
          `select item_name from order_items where order_id=$1 and item_type='package'`,
          [snapshot.rows[0].o.id],
        );
        assert.equal(items.rows[0].item_name, "Test Package");
        await db.exec(`delete from cart_items where item_type='package'`);
      },
    );
    await db.query(
      `update orders set razorpay_order_id='order_test' where id=$1`,
      [orderId],
    );
    await t.test("amount mismatch cannot mark an order paid", async () => {
      await assert.rejects(
        db.exec(`select settle_checkout('order_test','pay_test',1,'INR')`),
        /Payment amount mismatch/,
      );
      const result = await db.query<{ status: string }>(
        `select status from orders where id=$1`,
        [orderId],
      );
      assert.equal(result.rows[0].status, "pending");
    });
    await t.test(
      "settlement is repeatable and does not remove a subsequently edited cart",
      async () => {
        await db.exec(`update cart_items set quantity=3`);
        await db.exec(
          `select settle_checkout('order_test','pay_test',200000,'INR')`,
        );
        await db.exec(
          `select settle_checkout('order_test','pay_test',200000,'INR')`,
        );
        assert.equal(
          (await db.query(`select * from cart_items`)).rows.length,
          1,
        );
        await db.exec(`update orders set status='completed'`);
        await db.exec(
          `select settle_checkout('order_test','pay_test',200000,'INR')`,
        );
        const result = await db.query<{ status: string }>(
          `select status from orders where id=$1`,
          [orderId],
        );
        assert.equal(result.rows[0].status, "completed");
      },
    );
    await t.test(
      "successful checkout removes only the unchanged cart snapshot",
      async () => {
        const result = await db.query<{ o: { id: string } }>(
          `select begin_checkout($1,gen_random_uuid()) as o`,
          [customer],
        );
        await db.query(
          `update orders set razorpay_order_id='order_second' where id=$1`,
          [result.rows[0].o.id],
        );
        await db.exec(
          `select settle_checkout('order_second','pay_second',300000,'INR')`,
        );
        assert.equal(
          (await db.query(`select * from cart_items`)).rows.length,
          0,
        );
      },
    );
    await t.test(
      "lead submissions persist, duplicate subscriptions are safe, and limits are enforced",
      async () => {
        const lead = { kind: "newsletter", email: "reader@example.test" };
        for (let i = 0; i < 10; i++)
          await db.query(`select submit_lead($1::jsonb,'test-subject')`, [
            JSON.stringify(lead),
          ]);
        await assert.rejects(
          db.query(`select submit_lead($1::jsonb,'test-subject')`, [
            JSON.stringify(lead),
          ]),
          /Submission limit reached/,
        );
        assert.equal(
          (await db.query(`select * from newsletter_subscriptions`)).rows
            .length,
          1,
        );
        await db.query(`select submit_lead($1::jsonb,'enquiry-subject')`, [
          JSON.stringify({
            kind: "enquiry",
            email: "customer@example.test",
            name: "Customer",
            interest: "drone-show",
            message: "An event quote",
            eventDate: "2027-01-20",
            location: "Delhi",
          }),
        ]);
        assert.equal(
          (await db.query(`select * from enquiries`)).rows.length,
          1,
        );
      },
    );
    await asCustomer();
    await t.test("saved leads remain private to administrators", async () => {
      assert.equal((await db.query(`select * from enquiries`)).rows.length, 0);
      await db.exec(`set request.jwt.claim.sub='${admin}';`);
      assert.equal((await db.query(`select * from enquiries`)).rows.length, 1);
    });
  } finally {
    await db.close();
  }
});
