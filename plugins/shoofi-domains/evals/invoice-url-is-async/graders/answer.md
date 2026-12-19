---
type: llm
---
PASS if the answer says the receipt LINK on the order is not filled in at the moment of the charge but later, by a background step (a retry queue that fetches the document, or a later issuing/retry job), so an empty link right after paying is normally expected and not by itself a bug. Saying the card provider produces the document during the charge is fine, as long as the link on the order is described as arriving afterwards. Listing stuck states that WOULD be a bug is fine. FAIL if it says the link is written to the order as part of the charge itself, or calls an empty link right after paying a bug without qualification.
