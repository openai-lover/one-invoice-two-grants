# One Invoice, Two Grants

00:00:00  An accounting agent loses the reply to a payment request.

00:00:04  The payment permission changed, but the invoice stayed the same.

00:00:08  With a new grant, reusing the same key can start another payment.

00:00:13  Our local ledger blocks the retry against the original invoice.

00:00:18  The NEAR Intents SDK checks one receipt against the agreed terms.

00:00:23  A test recipient signs a fresh challenge for that operation.

00:00:27  After both checks, the simulated payment closes without another call.

00:00:34  Invoice C has the same amount but a different reference.

00:00:40  It enters review while the original invoice stays closed.

00:00:45  Take away the receipt and the ledger still blocks another call.

00:00:51  Can the recipient now tell whether the original payment settled?

00:00:57  The invoice stays open until a matching receipt arrives.

00:01:02  We tested twenty workers across two grants and one database.

00:01:08  Only one reservation survived, even after the simulated interruption.

00:01:13  Two signed checkpoints show how the public log grew.

00:01:18  We check the shared history. One altered hash breaks the match.

00:01:23  The public rules still reject our synthetic receipt. No funds moved.

00:01:30  Now change only the reference that the recipient expects.

00:01:37  The receipt no longer matches, so the invoice stays open.

00:01:44  A missing proof also leaves the payment waiting for review.

00:01:50  The recipient can check one item without opening other invoices.

00:01:55  A payout on BNB Smart Chain can still be public.

00:02:00  Restoring the original evidence closes the simulated invoice again.

00:02:05  The count of new payment calls still reads zero.

00:02:10  Replay the handoff and check which receipt closes invoice A.
