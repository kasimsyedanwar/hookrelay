# HookRelay

HookRelay delivers webhooks. An app sends it an event once, and HookRelay gets that event to every app that needs it, even if one of them is down at that moment.

> Work in progress. This page describes the full design, and some parts are not built yet.

## Why I am building it

Say a customer pays for an order. The shop has to tell the invoice app, but the invoice app is down. If the shop waits, the customer waits too. If it gives up, there is no invoice.

Sending one HTTP request is easy. I wanted to work on the harder part: what happens when a server, a worker or the queue stops halfway.

## How it works

```text
shop -> API -> PostgreSQL -> publisher -> queue -> worker -> invoice app
```

1. The API saves the event and its delivery job in one transaction, then answers 202.
2. The publisher finds jobs that are due and puts them in the queue.
3. A worker claims a job, signs the message and sends it.
4. If the other app fails, the job is tried again later, up to 8 times in 24 hours.
5. If every try fails, the owner can replay it.

## Design choices

- The database decides what happens. A queue message only says "look at this job", so a lost or repeated message does no harm.
- Delivery is at least once, not exactly once. If a reply gets lost, I can't know whether the other app did the work. Every delivery has a fixed ID so the receiver can ignore repeats.
- Customer URLs are checked when they are saved and again before each send, so nobody can point HookRelay at a private address.
- Each endpoint has a limit on open jobs, so one slow receiver doesn't hold up the rest.

## Built with

TypeScript, Node.js 24, Express, PostgreSQL, Prisma, ElasticMQ (a local stand-in for Amazon SQS), Docker, Vitest

## Running it

You need Node.js 24, pnpm and Docker. I will add the steps when the first version runs from a clean clone.

## Known limits

- Events can arrive out of order.
- Events sent while an endpoint is paused are not delivered to it later.
- There are no email alerts for failed deliveries.