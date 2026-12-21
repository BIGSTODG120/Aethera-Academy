# Voices on this device

Open **Parent → Settings → Voice on this device**, choose a local voice, and use **Test the voice**. The list shown by this browser is the source of truth. A Windows or phone voice being installed does not guarantee that a particular browser exposes it to websites.

The academy uses only voices the browser identifies as local. Online voices are labelled and unavailable for selection. If there is no local voice, the page remains readable and explains why narration is unavailable. It does not silently send a child's text to a remote default voice. Local service reporting comes from the browser; this is not an independent audit of an operating system's speech implementation. See [MDN's localService definition](https://developer.mozilla.org/en-US/docs/Web/API/SpeechSynthesisVoice/localService).

With automatic choice, Kip prefers a local U.S. English Microsoft Natural voice if one is exposed, then Microsoft Zira, then another suitable local voice. A valid explicitly selected local voice takes priority. Pace adjusts by practice band, and parents can change it. Rate and pitch adjustments do not turn a legacy voice into a neural or human voice.

## What was observed on the review PC

Opera exposed **Microsoft David, Microsoft Mark, and Microsoft Zira — English (United States)**, all with localService=true. No Natural voice appeared. Zira is therefore the available default preference here. A temporary browser sample was invoked; subjective audio quality was not certified. An independently generated Windows Zira Desktop WAV is retained in the local audit evidence. Headless Chrome exposed no voices and is not evidence that Opera has none.

## Adding voices

On Windows, Microsoft documents **Narrator settings → Add legacy voices → Manage voices → Add voices**. After installing an appropriate language voice, reopen the browser and check the academy's list again. Natural voices installed for Windows Narrator may have different availability from legacy voices; installation alone does not establish browser access. See [Microsoft's supported languages and voices](https://support.microsoft.com/en-us/accessibility/windows/narrator/appendix-a-supported-languages-and-voices).

On Apple or Android devices, use the system's spoken-content or text-to-speech settings, then reopen the browser. Availability and names vary by operating-system and browser version. Only a voice appearing in this browser's list as local can be used by the academy. No unofficial voice adapter, cloud API, subscription, or credential is required.

## Reading behavior

Fill-in underscores are spoken as **blank**. Programming names such as snake_case keep the spoken word **underscore**. Punctuation-only choices are named, including period, question mark and exclamation point. Decimal values are kept together. Read-along boundaries map back to the written prompt; the options do not restart its highlight.

A new reading, a stop action, or a narrator preference change cancels the earlier queue. Browser boundary events vary, so a browser without those events shows text without a guessed highlight. Narration is off by default. These behaviors are tested with an instrumented speech engine; those tests verify wiring and text, not sound quality on every device.
