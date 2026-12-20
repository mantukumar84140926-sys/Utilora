import type { Metadata } from "next";
import UtiloraApp from "../../../components/UtiloraApp";
import { toolGuides } from "../tool-guides";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Binary, Braces, Calculator, CalendarDays, CaseSensitive, Clock, Coins, Code2, Database, FileImage, FileJson, FileText, Fingerprint, Fuel, Gauge, Globe2, Hash, Image as ImageIcon, Link2, ListOrdered, LockKeyhole, Network, Palette, Percent, QrCode, Receipt, Regex, Ruler, Scale, Timer, Type, Wifi, Zap, type LucideIcon } from "lucide-react";

const toolIcons:Record<string,LucideIcon>={
 "word-counter":Type,"case-converter":CaseSensitive,"remove-line-breaks":ListOrdered,
 "json-formatter":FileJson,"json-minifier":Braces,"base64-encoder":Binary,
 "binary-text-converter":Binary,"hex-text-converter":Hash,"url-encoder":Link2,
 "url-slug-generator":Link2,"qr-code-generator":QrCode,"wi-fi-qr-code-generator":Wifi,
 "percentage-calculator":Percent,"discount-calculator":Percent,"tip-calculator":Receipt,
 "bmi-calculator":Scale,"password-generator":LockKeyhole,"uuid-generator":Fingerprint,
 "typing-speed-test":Zap,"image-compressor":ImageIcon,"image-resizer":ImageIcon,
 "image-format-converter":FileImage,"merge-pdf":FileText,"split-pdf":FileText,
 "pdf-compressor":FileText,"pdf-to-jpg":FileImage,"jpg-to-pdf":FileImage,
 "currency-converter":Coins,"gst-calculator":Receipt,"vat-calculator":Receipt,
 "sales-tax-calculator":Receipt,"compound-interest-calculator":Coins,
 "loan-payment-calculator":Calculator,"mortgage-calculator":Calculator,
 "date-difference-calculator":CalendarDays,"weekday-finder":CalendarDays,
 "online-timer":Timer,"online-stopwatch":Clock,"time-duration-calculator":Clock,
 "unix-timestamp-converter":Clock,"world-clock":Globe2,"time-zone-converter":Globe2,
 "color-contrast-checker":Palette,"rgb-to-hex-converter":Palette,"hex-to-rgb-converter":Palette,
 "regex-tester":Regex,"ip-subnet-calculator":Network,"ipv4-address-validator":Network,
 "ipv6-address-validator":Network,"my-ip-address":Globe2,"data-storage-converter":Database,
 "fuel-cost-calculator":Fuel,"length-converter":Ruler,"weight-converter":Scale,
 "speed-converter":Gauge,"random-number-generator":Hash,"random-team-generator":ListOrdered,
 "coin-flip":Coins,"dice-roller":Calculator,"text-to-speech":Type
};
function ToolIcon({slug}:{slug:string}){let Icon=toolIcons[slug];if(!Icon){if(/word|text|line|case|slug|hashtag/.test(slug))Icon=Type;else if(/json|xml|html|code|regex|binary|hex|unicode|base/.test(slug))Icon=Code2;else if(/image|jpg|pdf/.test(slug))Icon=ImageIcon;else if(/url|link/.test(slug))Icon=Link2;else if(/date|weekday|calendar|day/.test(slug))Icon=CalendarDays;else if(/time|clock|timer|duration/.test(slug))Icon=Clock;else if(/currency|profit|margin|interest|cost|price/.test(slug))Icon=Coins;else if(/tax|gst|vat|bill|tip|receipt/.test(slug))Icon=Receipt;else if(/ip-address|^ipv|network|subnet|mac-address/.test(slug))Icon=Network;else if(/color|rgb|hex/.test(slug))Icon=Palette;else if(/password|security/.test(slug))Icon=LockKeyhole;else if(/qr/.test(slug))Icon=QrCode;else if(/wifi/.test(slug))Icon=Wifi;else if(/random|coin|dice/.test(slug))Icon=Zap;else if(/unit|length|weight|volume|area|speed/.test(slug))Icon=Ruler;else Icon=Calculator;}return <Icon size={30} strokeWidth={1.8} aria-hidden="true"/>;}

export const revalidate = 300;

async function getPublishedInternalLinks(slug: string): Promise<Array<{ target_path: string; anchor_text: string }>> {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!base || !key) return [];
  const query = new URLSearchParams({
    select: "target_path,anchor_text",
    source_path: "eq./tools/" + slug,
    order: "published_at.desc",
  });
  try {
    const response = await fetch(base + "/rest/v1/utilora_seo_published_internal_links?" + query.toString(), {
      headers: { apikey: key, Authorization: "Bearer " + key },
      next: { revalidate: 300 },
    });
    if (!response.ok) return [];
    const data = await response.json();
    return Array.isArray(data) ? data.filter((item) =>
      typeof item.target_path === "string" &&
      item.target_path.startsWith("/tools/") &&
      typeof item.anchor_text === "string"
    ) : [];
  } catch {
    return [];
  }
}

const tools = [
  { slug:"word-counter", name:"Word Counter", description:"Count words, characters, sentences and estimated reading time in text.", seoDescription:"Count words, characters and sentences online with Utilora’s free word counter. Check text length and estimated reading time in your browser.", category:"Text", example:"Paste an article, essay, email or social post to see its length at a glance.", steps:["Paste or type your text into the input area.","Review word, character and sentence counts.","Edit your text and watch the totals update."], guide:"Word counts can differ between apps because they may treat hyphens, apostrophes, symbols and languages differently. Use this counter as a consistent estimate while drafting essays, articles, reports, applications and social posts. Character totals are useful when a platform has a length limit, while estimated reading time is only a guide based on average reading speed. Always follow the counting rules of the publisher or form you are submitting to." },
  { slug:"case-converter", name:"Case Converter", description:"Change text to uppercase, lowercase, title case or sentence case.", category:"Text", example:"Convert headings, captions and copied text into a consistent writing style.", steps:["Paste the text you want to change.","Choose the output case.","Copy the converted text."], guide:"Choose a consistent text style before publishing headings, labels or social captions. Uppercase is useful for short labels, while sentence case is often easier to read in longer copy. Title case rules differ between style guides, so check important brand or publication requirements after converting. Keep the original text if the capitalization carries meaning, such as product codes or acronyms." },
  { slug:"remove-line-breaks", name:"Remove Line Breaks", description:"Clean copied text by replacing unwanted line breaks with spaces.", category:"Text", example:"Useful when text copied from PDFs or narrow columns contains broken lines.", steps:["Paste the text with unwanted line breaks.","The tool joins the lines and tidies repeated spaces.","Copy the cleaned result."], guide:"Text copied from PDFs, scanned documents and narrow web columns can contain line breaks in the middle of sentences. Joining those lines is useful before editing or searching, but it can also remove paragraph boundaries and list formatting. Review headings, bullet lists and addresses after cleaning. Keep the original text if its line structure carries meaning." },
  { slug:"json-formatter", name:"JSON Formatter", description:"Format and validate JSON with readable indentation in your browser.", category:"Developer", example:"Paste a compact or hard-to-read JSON object to inspect its structure.", steps:["Paste valid JSON into the editor.","Review the formatted output or the validation error.","Copy the readable JSON."], guide:"JSON must use double-quoted property names and strings, valid commas, and matching braces or brackets. Paste the complete JSON document to identify syntax errors and format nested objects with readable indentation. Formatting changes whitespace only; it does not validate whether an API schema or application accepts the data. Avoid pasting passwords, access tokens or private customer records into online tools." },
  { slug:"base64-encoder", name:"Base64 Encoder", description:"Encode plain text to Base64 or decode Base64 text locally.", category:"Developer", example:"Convert small text snippets for development and debugging workflows.", steps:["Paste text or a Base64 string.","Select Encode or Decode.","Copy the converted result."], guide:"Base64 represents bytes as printable text; it is an encoding format, not encryption. Use it for small text snippets, test payloads and debugging, and remember that binary files need byte-safe handling rather than ordinary text conversion. Anyone who obtains a Base64 string can usually decode it, so never use Base64 alone to protect passwords, API keys or confidential information." },
  { slug:"url-encoder", name:"URL Encoder", description:"Encode or decode URL components so reserved characters are handled safely.", category:"Developer", example:"Prepare query parameter values containing spaces or punctuation.", steps:["Paste the URL component.","Choose Encode or Decode.","Copy the resulting component."], guide:"URL encoding converts characters that have special meaning in URLs into percent-encoded bytes. Encode an individual query parameter value when it contains spaces, ampersands or punctuation; do not blindly encode an entire URL that already contains separators such as ? and &. When decoding, malformed percent sequences may be invalid. Check the final link in your browser before sharing it." },
  { slug:"percentage-calculator", name:"Percentage Calculator", description:"Calculate a percentage of a value using a simple two-number input.", category:"Calculator", example:"Enter 15, 240 to calculate 15 percent of 240.", steps:["Enter the percentage, followed by a comma and the total.","Read the calculated amount.","Change either number to recalculate."], guide:"To find a percentage of a number, multiply the number by the percentage and divide by 100. For example, 15% of 240 is 36. This is useful for discounts, tips, tax estimates, mark changes and comparing quantities. Check whether a percentage should be calculated before or after tax or another adjustment; the order can change the final amount. Use the dedicated discount or tax calculator when you need a full price breakdown." },
  { slug:"bmi-calculator", name:"BMI Calculator", description:"Estimate adult body mass index from height in centimetres and weight in kilograms.", category:"Calculator", example:"Enter 170, 65 for a screening estimate. This is not a diagnosis.", steps:["Enter height in centimetres, then weight in kilograms.","Review the BMI estimate and broad adult range.","Use the result as general information, not medical advice."], guide:"Body mass index is calculated from weight in kilograms divided by height in metres squared. It is a broad screening measure for adults, not a diagnosis and not a direct measurement of body fat. It may not describe health accurately for every person, including athletes and some older adults. Children and teenagers require age- and sex-specific interpretation, so do not use adult ranges for them." },
  { slug:"password-generator", name:"Password Generator", description:"Generate a random password locally using your browser's cryptographic random source.", seoDescription:"Generate a strong random password online with your browser’s secure random source. Choose a length from 8 to 64 characters; no account required.", category:"Security", example:"Generate a password between 8 and 64 characters without sending it to a server.", steps:["Enter a desired length from 8 to 64.","Generate a password using the tool.","Copy it and store it in a trusted password manager."], guide:"Use a different random password for every account. Longer passwords are generally harder to guess, and a password manager makes it practical to store unique credentials instead of reusing memorable phrases. Generate a password on a trusted device, copy it directly into your password manager, and avoid sending it through chat or email. A generated password cannot protect an account if it is reused, exposed in a phishing page, or stored insecurely." },
  { slug:"typing-speed-test", name:"Typing Speed Test", description:"Take a free 60-second typing speed test to measure words per minute (WPM) and typing accuracy. The test runs in your browser.", category:"Everyday", example:"Start the one-minute test and type the displayed passage as accurately as possible.", steps:["Select Start test to begin the 60-second countdown.","Type the displayed passage into the text area.","Review your words-per-minute score and accuracy when the test ends."], guide:"The test runs for 60 seconds and reports words per minute (WPM) alongside character accuracy. A useful practice routine is to repeat the test with the same keyboard, focus on accuracy first, and then build speed without looking down at the keys. Results can vary with passage difficulty, punctuation and device input. Treat one score as a snapshot rather than a complete measure of typing ability." },
  { slug:"wi-fi-qr-code-generator", name:"Wi-Fi QR Code Generator", description:"Create a Wi-Fi QR code for WPA, WEP or open networks. Generate and download the code locally without uploading network details.", category:"Everyday", example:"Enter your Wi-Fi network name and password, then generate a QR code for guests to scan.", steps:["Enter the exact Wi-Fi network name (SSID).","Choose the network security type and enter the password if required.","Generate the QR code and share it only with people you trust."], guide:"A Wi-Fi QR code can let guests join a network without typing the password. Enter the network name exactly as configured, including capitalization and spaces, and select the correct security type. Test the downloaded code with a second device before printing it. Anyone who can scan the code may be able to join, so share it only where appropriate and regenerate it if access should change." },
  { slug:"sort-lines", name:"Sort Lines", description:"Sort a multi-line list alphabetically, without regard to letter case.", category:"Text", example:"Arrange names, keywords or short lists in alphabetical order.", steps:["Paste one item per line.","Review the alphabetically sorted lines.","Copy the sorted list."], guide:"Put one item on each line before sorting. Case-insensitive alphabetical sorting is useful for names, keywords, inventory lists and copied data, but it does not understand every language's dictionary rules or numeric ordering. Review the output when accents, punctuation, leading numbers or mixed scripts matter. Keep a copy of the original list if its initial order has meaning." },
  { slug:"url-slug-generator", name:"URL Slug Generator", description:"Turn a title into a lowercase, hyphen-separated URL slug.", category:"Text", example:"Convert a page title into a readable URL path segment.", steps:["Paste a page or article title.","Review the normalized slug.","Copy it into your content workflow."], guide:"A good URL slug is short, readable and describes the page topic. Use lowercase words separated by hyphens, remove unnecessary filler words, and avoid dates or details that may quickly become outdated. If a page already has a published URL, changing its slug can break links; set up a permanent redirect and update internal links before making the change." },
  { slug:"qr-code-generator", name:"QR Code Generator", description:"Create a free QR code for a website URL, text or contact information and download it as a PNG. QR generation runs locally in your browser.", seoDescription:"Create and download a free QR code for a URL or text in your browser. Test the PNG before printing or sharing it.", category:"Everyday", example:"Enter https://example.com, select Generate QR code, then download the PNG image.", steps:["Enter the URL or text you want to encode.","Choose the image size and error-correction level.","Select Generate QR code and download the PNG. Scan the code with a phone to test it before sharing."], guide:"A QR code stores the exact text or web address you enter; it does not automatically create a trackable or editable destination. Before printing a code on packaging, posters or business cards, scan the downloaded image with more than one phone camera and confirm that the destination is correct. Keep a clear margin around the code, use strong contrast, and avoid placing a logo over the pattern unless you test it carefully. Never encode passwords or private information in a code that will be shared publicly." },
  { slug:"binary-text-converter", name:"Binary Text Converter", description:"Convert text to binary bytes or decode groups of binary digits back to text.", category:"Developer", example:"Encode the word Hi into binary or decode a space-separated binary sequence.", steps:["Paste text or space-separated binary groups.","Choose Encode or Decode.","Copy the converted result."], guide:"Binary text represents encoded bytes using only 0 and 1. This converter uses groups of eight bits for UTF-8 bytes, so non-ASCII characters may require multiple groups. Keep spaces between byte groups when decoding and do not confuse binary text with a binary file. For large files or network protocols, use a byte-aware tool designed for that format." },
  { slug:"hex-text-converter", name:"Hex Text Converter", description:"Convert text to hexadecimal bytes or decode hexadecimal pairs into text.", category:"Developer", example:"Inspect a text string as hexadecimal byte values.", steps:["Paste text or hexadecimal byte pairs.","Choose Encode or Decode.","Copy the converted result."], guide:"Hexadecimal is a compact way to display bytes using digits 0–9 and letters A–F. Text encoded as UTF-8 may produce several hex pairs for a single visible character, especially for emoji and non-Latin scripts. Keep pairs complete when decoding and check that the input contains only valid hexadecimal characters. Hex is an encoding representation, not encryption." },
  { slug:"average-calculator", name:"Average Calculator", description:"Calculate the arithmetic mean of a list of numbers.", category:"Calculator", example:"Enter 10, 20, 30 to calculate an average of 20.", steps:["Enter numbers separated by commas or spaces.","Review the arithmetic mean.","Add or remove values to recalculate."], guide:"The arithmetic mean is found by adding all values and dividing by the number of values. It is useful for simple summaries, but unusually high or low values can pull the average away from what is typical. For skewed data, compare the mean with the median. Check that every entry uses the same unit and that missing values have been handled consistently." },
  { slug:"discount-calculator", name:"Discount Calculator", description:"Calculate a discounted sale price and the amount saved.", category:"Calculator", example:"Enter 1200, 20 to calculate a 20 percent discount on 1200.", steps:["Enter the original price and discount percentage.","Review the sale price and savings.","Check the currency and tax rules separately."], guide:"A discount percentage is applied to the original price to calculate the amount saved and the sale price. For example, a 20% discount on 100 leaves a price of 80 before any additional tax or fees. Compare like-for-like prices and check whether a store applies the discount before or after tax. This calculator is an estimate, not a retailer's final checkout total." },
  { slug:"tip-calculator", name:"Tip Calculator", description:"Calculate a tip amount and total bill from a bill value and tip percentage.", category:"Calculator", example:"Enter 850, 10 to calculate a 10 percent tip on 850.", steps:["Enter the bill amount and tip percentage.","Review the tip and total.","Adjust the percentage to compare amounts."], guide:"A tip is commonly calculated as a percentage of the bill before any optional split between diners. Enter the bill amount and tip percentage to estimate the tip and total. If several people are sharing the bill, divide the final total by the number of people and agree whether tax, service charges or discounts are included in the tip base." },
  { slug:"loan-payment-calculator", name:"Loan Payment Calculator", description:"Estimate monthly loan payments, total repayment and interest from principal, annual rate and term.", category:"Calculator", example:"Enter 500000, 9, 5 for a 500,000 loan at 9 percent for five years.", steps:["Enter principal, annual interest rate and term in years.","Review estimated monthly payment and total interest.","Compare with your lender's official repayment schedule."], guide:"A fixed-rate loan payment estimate depends on the amount borrowed, annual interest rate and repayment term. A longer term can lower the monthly payment while increasing the total interest paid. The estimate may exclude origination fees, insurance, taxes, late charges and variable-rate changes. Compare the APR and the lender's full repayment schedule before making a borrowing decision." },
  { slug:"random-number-generator", name:"Random Number Generator", description:"Generate a random whole number within an inclusive minimum and maximum range.", category:"Calculator", example:"Enter 1, 100 to generate a whole number from 1 through 100.", steps:["Enter the minimum and maximum whole numbers.","Generate a value within that inclusive range.","Generate again whenever you need another value."], guide:"Set the minimum and maximum values to define an inclusive range. The result can be used for casual choices, classroom activities, simulations and test data. For lotteries, audits or security-sensitive selection, confirm that the method and randomness source meet the relevant rules. A generated number is not proof of fairness or an official draw result." },
  { slug:"age-calculator", name:"Age Calculator", description:"Calculate elapsed age in years, months and days from a birth date.", category:"Calculator", example:"Enter a birth date in YYYY-MM-DD format.", steps:["Enter your date of birth using YYYY-MM-DD.","Review the age calculated as of today.","Check the date format if the input is rejected."], guide:"For a reliable result, enter the birth date in year-month-day format and check that the date is valid. The calculator compares calendar years, months and days rather than simply dividing the number of elapsed days by 365. Results can differ by one day around time-zone boundaries if a birth date is entered using a different local calendar date." },
  { slug:"date-difference-calculator", name:"Date Difference Calculator", description:"Count the number of calendar days between two dates.", category:"Calculator", example:"Enter 2026-01-01, 2026-01-31 to calculate the elapsed days.", steps:["Enter the first date in YYYY-MM-DD format.","Enter the second date after a comma.","Review the absolute difference in days."], guide:"Enter both dates in year-month-day format to count the calendar days between them. The result is the elapsed difference and does not automatically include both the start and end dates as inclusive days. For contracts, travel bookings, billing or deadlines, check the rule that applies to your situation, including local holidays and whether the first day counts." },
  { slug:"line-counter", name:"Line Counter", description:"Count total lines and non-empty lines in a text block.", category:"Text", example:"Paste a multi-line note or list to see its total and non-empty line counts.", steps:["Paste your multi-line text.","Review total and non-empty line counts.","Edit the text to update the counts."], guide:"Line counts depend on how line breaks are represented in the source text. A trailing newline may create an additional empty line in some editors, while blank lines and whitespace-only lines may be counted differently. Use the total and non-empty counts to inspect pasted text, source files or logs, then compare with the target editor's counting convention." },
  { slug:"word-frequency-counter", name:"Word Frequency Counter", description:"Count repeated words and sort the most frequent terms to the top.", category:"Text", example:"Paste a paragraph to see the most common words in it.", steps:["Paste the text to analyze.","Review the frequency list, sorted by count.","Use the results to spot repeated wording."], guide:"Word frequency analysis helps identify repeated terms in drafts, transcripts and keyword lists. Common words, punctuation, capitalization and language-specific tokenization can affect counts, so treat the output as a quick overview rather than a linguistic analysis. Review the highest-frequency terms in context: repetition may be intentional, and frequency alone does not measure content quality or search relevance." },
  { slug:"whitespace-cleaner", name:"Whitespace Cleaner", description:"Trim each line and normalize repeated spaces and tabs.", category:"Text", example:"Clean pasted text that contains uneven spacing or indentation.", steps:["Paste text with inconsistent spacing.","Review the normalized lines.","Copy the cleaned text."], guide:"Extra spaces and tabs often appear when text is copied from spreadsheets, PDFs or formatted documents. Normalizing whitespace can make text easier to compare, store or paste into forms. This cleaner trims each line and reduces repeated spaces, so inspect code blocks, fixed-width data and intentionally aligned text before using the result." },
  { slug:"json-minifier", name:"JSON Minifier", description:"Validate JSON and remove unnecessary whitespace to create compact output.", category:"Developer", example:"Paste formatted JSON to produce a compact single-line representation.", steps:["Paste valid JSON.","Review the compact output or validation error.","Copy the minified JSON."], guide:"JSON minification removes indentation and unnecessary whitespace while preserving the data structure. It can reduce payload size for APIs and configuration files, but it does not compress the data like gzip or validate it against an application's schema. Keep a readable original for debugging, and never paste secrets or personal records into an untrusted environment." },
  { slug:"html-entity-decoder", name:"HTML Entity Decoder", description:"Decode HTML character entities into readable text in your browser.", category:"Developer", example:"Decode strings such as &amp; and &lt; into their corresponding characters.", steps:["Paste text containing HTML entities.","Review the decoded text.","Copy the readable result."], guide:"HTML entities represent reserved characters and symbols in markup, such as ampersands and angle brackets. Decoding is useful when copied text displays strings like &amp; or numeric character references. Be careful when placing decoded content back into a web page: text that becomes HTML markup must be escaped or safely rendered to avoid introducing cross-site scripting vulnerabilities." },
  { slug:"xml-validator", name:"XML Validator", description:"Check whether an XML document is well-formed using your browser's XML parser.", category:"Developer", example:"Paste an XML snippet to check for mismatched tags and parsing errors.", steps:["Paste the XML document.","Review whether the document is well-formed.","Correct any reported parsing errors and check again."], guide:"Well-formed XML requires a single root element, correctly nested tags, quoted attribute values and matching opening and closing tags. A browser parser can identify syntax errors, but a well-formed document may still fail an application's schema or business rules. Validate against the required XSD or DTD separately when the receiving system requires one." },
  { slug:"mortgage-calculator", name:"Mortgage Calculator", description:"Estimate monthly mortgage principal and interest, property tax, home insurance and total payment.", category:"Calculator", example:"Enter 250000, 6.5, 30, 3600, 1200 for a 250,000 loan at 6.5 percent over 30 years, with annual property tax of 3,600 and insurance of 1,200.", steps:["Enter the loan amount, annual interest rate and loan term in years.","Optionally add annual property tax and annual home insurance; enter 0 if either does not apply.","Review estimated monthly principal and interest, tax, insurance, total payment and total interest. This estimate excludes HOA fees, mortgage insurance, closing costs and rate changes."], guide:"A mortgage estimate depends on the loan principal, annual interest rate and repayment term. Adding annual property tax and home insurance gives a broader monthly housing estimate, but the result is not a lender offer or approval. It excludes items such as HOA fees, private mortgage insurance, closing costs and future rate changes. Compare the estimate with the lender's amortization schedule and check whether the quoted rate is fixed or variable." },
  { slug:"compound-interest-calculator", name:"Compound Interest Calculator", description:"Estimate compound growth using principal, annual rate, years and compounding frequency.", category:"Calculator", example:"Enter 10000, 8, 5, 12 for monthly compounding over five years.", steps:["Enter principal, annual interest rate, years and compounding frequency.","Review the estimated final amount and interest earned.","Treat the result as an estimate, not a guaranteed return."], guide:"Compound growth applies interest to the principal and previously accumulated interest at each compounding period. The result depends on the rate, time and compounding frequency; regular deposits, withdrawals, fees and taxes are not included unless the calculator explicitly supports them. Treat the result as a mathematical estimate, not a promised investment return." },
  { slug:"sales-tax-calculator", name:"Sales Tax Calculator", description:"Calculate a sales tax amount and final price including tax.", category:"Calculator", example:"Enter 999, 18 to calculate 18 percent tax on 999.", steps:["Enter the pre-tax price and tax percentage.","Review the tax amount and total.","Check local tax rules for the actual transaction."], guide:"Sales tax rates and rules vary by location, product type and transaction. This calculator estimates tax added to a pre-tax amount using the rate you enter; it does not determine the applicable jurisdiction, exemptions, shipping treatment or tax-inclusive breakdown. Confirm the current official rate and local rules before using the result on an invoice or filing." },
  { slug:"uuid-generator", name:"UUID Generator", description:"Generate a random version 4 UUID using your browser's cryptographic API.", category:"Security", example:"Create a unique identifier for development, testing or sample data.", steps:["Open the UUID Generator.","A random UUID is generated in your browser.","Copy the identifier for your development task."], guide:"A version 4 UUID is a randomly generated identifier commonly used for records, test data and application objects. It is designed to be unique with an extremely low collision probability, but it is not a password, access token or proof of identity. Do not use a public UUID as the only authorization check for sensitive resources." },
  { slug:"image-compressor", name:"Image Compressor", description:"Compress JPG, PNG and WebP images online for smaller file sizes. Images are processed locally in your browser and are not uploaded.", seoDescription:"Compress JPG, PNG and WebP images online in your browser. Adjust quality, compare file sizes and download a smaller WebP without uploading files.", category:"Everyday", example:"Choose a photo, adjust compression quality, then download a smaller WebP image.", steps:["Choose a JPG, PNG or WebP image smaller than 20 MB.","Adjust the quality slider and select Compress image.","Review the new file size and download the WebP result."], guide:"Image compression is a balance between file size and visual quality. Start with a moderate quality setting, compare the result at its intended display size, and lower the quality only if the image still looks clear. Large photographs often shrink more than screenshots or graphics with sharp text. Keep the original file until you have checked the downloaded WebP image, especially before replacing images used in a website, presentation or online store." },
  { slug:"online-stopwatch", name:"Online Stopwatch", description:"Use a free online stopwatch to measure elapsed time for workouts, study sessions, cooking and everyday activities.", seoDescription:"Use Utilora’s free online stopwatch to start, pause, resume and reset an elapsed-time timer for workouts, study sessions and everyday tasks.", category:"Everyday", example:"Select Start to begin timing, Pause to stop temporarily, and Reset to return to zero.", steps:["Select Start to begin measuring elapsed time.","Select Pause to stop the stopwatch without clearing the elapsed time.","Select Reset to clear the time and start again."] },
  { slug:"image-resizer", name:"Image Resizer", description:"Resize JPG, PNG and WebP images online to custom dimensions. The image is processed locally in your browser.", category:"Everyday", example:"Upload an image and enter 1200 as the width to resize it while preserving its aspect ratio.", steps:["Choose a JPG, PNG or WebP image smaller than 20 MB.","Enter a target width, height, or both in pixels. The aspect ratio is preserved.","Select Resize image and download the result."], guide:"Choose dimensions that match the place where the image will be used. Enlarging a small image cannot restore detail that was not present in the original, while reducing dimensions can lower file size and improve page loading. Keep the aspect ratio locked when you want to avoid stretching faces or logos. Save a copy of the original before replacing production artwork." },
  { slug:"text-to-speech", name:"Text to Speech", description:"Convert written text into spoken audio using your browser's built-in speech synthesis. Text is processed on your device.", seoDescription:"Read text aloud with your browser’s built-in text-to-speech feature. Voice and language options depend on your device; no installation required.", category:"Everyday", example:"Paste a paragraph, article excerpt or message, then select Speak text to hear your browser read it aloud.", steps:["Paste or type the text you want to hear.","Select Speak text and adjust your device volume.","Select Stop to end playback at any time."], guide:"Speech is produced through the browser or device's built-in speech synthesis engine. The available voices, accents, languages and pronunciation quality vary by operating system and browser, so the same text may sound different on another device. Try a short sample first, choose a suitable voice where options are available, and keep the page open while speech is playing. Do not enter confidential text into a device or browser you do not trust." },
  { slug:"rgb-to-hex-converter", name:"RGB to HEX Converter", description:"Convert RGB color channel values from 0 to 255 into a six-digit HEX color code.", category:"Developer", example:"Enter 255, 0, 128 to convert an RGB color to HEX.", steps:["Enter red, green and blue values separated by commas.","Keep each channel between 0 and 255.","Copy the resulting HEX color code."] },
  { slug:"hex-to-rgb-converter", name:"HEX to RGB Converter", description:"Convert a six-digit HEX color code into red, green and blue channel values.", category:"Developer", example:"Enter #FF0080 to get its RGB channel values.", steps:["Enter a six-digit HEX color, with or without #.","Review the red, green and blue values.","Copy the RGB values into your design or code."] },
  { slug:"temperature-converter", name:"Temperature Converter", description:"Convert a temperature from Celsius to Fahrenheit or Fahrenheit to Celsius.", category:"Calculator", example:"Enter 25, C to convert 25 degrees Celsius to Fahrenheit.", steps:["Enter the temperature value and C or F.","Review the converted temperature.","Use the correct source unit for the value you entered."], guide:"Celsius and Fahrenheit use different zero points and degree sizes. To convert Celsius to Fahrenheit, multiply by 9/5 and add 32; to convert Fahrenheit to Celsius, subtract 32 and multiply by 5/9. For scientific, medical or industrial use, confirm the required precision and measurement source rather than relying on a rounded display value." },
  { slug:"unix-timestamp-converter", name:"Unix Timestamp Converter", description:"Convert a Unix timestamp in seconds into a UTC ISO date and time.", category:"Developer", example:"Enter a Unix timestamp in seconds to inspect its UTC date.", steps:["Paste a Unix timestamp measured in seconds.","Review the UTC date and time.","If your source is milliseconds, divide it by 1,000 first."] },
  { slug:"time-duration-calculator", name:"Time Duration Calculator", description:"Calculate elapsed time between two 24-hour clock times, including overnight periods.", category:"Calculator", example:"Enter 09:30, 17:15 to calculate seven hours and 45 minutes.", steps:["Enter a start time in HH:MM format.","Enter an end time after a comma.","Review the elapsed hours and minutes."] },
  { slug:"percentage-change-calculator", name:"Percentage Change Calculator", description:"Calculate percentage increase or decrease between an original value and a new value.", category:"Calculator", example:"Enter 80, 100 to calculate a 25 percent increase.", steps:["Enter the original value and the new value.","Review the percentage change.","A zero original value cannot be used as the percentage baseline."] },
  { slug:"ratio-simplifier", name:"Ratio Simplifier", description:"Reduce a ratio of two positive whole numbers to its simplest form.", category:"Calculator", example:"Enter 24, 36 to simplify the ratio to 2:3.", steps:["Enter two positive whole numbers separated by a comma.","Review the simplified ratio.","Use the result to compare proportional quantities."] },
  { slug:"color-contrast-checker", name:"Color Contrast Checker", description:"Calculate the WCAG contrast ratio between two six-digit HEX colors and check AA text thresholds.", category:"Developer", example:"Enter #FFFFFF, #000000 to check the contrast between white and black.", steps:["Enter the foreground and background HEX colors.","Review the contrast ratio and AA checks.","Use the result to improve text readability and accessibility."] },
  { slug:"random-list-picker", name:"Random List Picker", description:"Choose one random entry from a list of options, one per line.", seoDescription:"Pick a random item from a list online. Paste names, tasks or choices on separate lines and let Utilora’s free random list picker select one.", category:"Text", example:"Paste names, tasks or choices on separate lines and pick one at random.", steps:["Enter one option on each line.","Review the randomly selected item.","Run it again to make another selection."] },
  { slug:"date-add-or-subtract-calculator", name:"Date Add or Subtract Calculator", description:"Add or subtract a whole number of days from a date.", category:"Calculator", example:"Enter 2026-11-27, 30 to calculate the date 30 days later.", steps:["Enter a date in YYYY-MM-DD format.","Enter a positive or negative number of days after a comma.","Review the resulting calendar date."] },
  { slug:"weekday-finder", name:"Weekday Finder", description:"Find the weekday name for a calendar date.", category:"Calculator", example:"Enter a date such as 2026-11-27 to see its weekday.", steps:["Enter a date in YYYY-MM-DD format.","Review the weekday name.","Check the date format if the input is rejected."] },
  { slug:"online-timer", name:"Online Timer", description:"Set a free online countdown timer for study sessions, cooking, workouts, breaks and everyday tasks. The timer runs in your browser.", category:"Everyday", example:"Enter 300 seconds to start a five-minute countdown. Pause or reset it whenever needed.", steps:["Enter a duration in seconds, from 1 to 86,400.","Select Start to begin the countdown; use Pause to stop temporarily.","Select Reset to clear the timer. Keep the browser tab open while it runs."], guide:"Set a duration from 1 second up to 24 hours, then start the countdown. The timer is useful for study intervals, cooking, exercise rounds and short work breaks. Keep the browser tab open and allow the device to remain active if you need an audible alert; power-saving settings and browser permissions can affect notifications or sound. Pause when you need to interrupt a session and reset before starting a new one." },
  { slug:"number-base-converter", name:"Number Base Converter", description:"Convert integer values between bases 2 and 36, including binary, decimal and hexadecimal.", category:"Developer", example:"Enter FF, 16, 2 to convert hexadecimal FF into binary.", steps:["Enter the number to convert.","Enter its source base and target base, separated by commas.","Copy the converted integer."] },
  { slug:"gcd-and-lcm-calculator", name:"GCD and LCM Calculator", description:"Find the greatest common divisor and least common multiple of two whole numbers using exact integer arithmetic.", category:"Calculator", example:"Enter 24, 36 to get GCD 12 and LCM 72.", steps:["Enter two whole numbers separated by a comma.","Review the greatest common divisor and least common multiple.","Use negative inputs if needed; their absolute values are used."] },
  { slug:"prime-number-checker", name:"Prime Number Checker", description:"Check whether an integer is prime using trial division, with a clear limit for very large values.", category:"Calculator", example:"Enter 97 to check whether it is prime.", steps:["Enter a non-negative whole number.","Review the primality result or a factor when one is found.","For very large values, note the tool's stated trial-division limit."] },
  { slug:"factorial-calculator", name:"Factorial Calculator", description:"Calculate exact factorials with BigInt arithmetic for whole numbers from 0 to 5000.", category:"Calculator", example:"Enter 10 to calculate 10! = 3628800.", steps:["Enter a non-negative whole number from 0 to 5000.","Select or enter the value in the tool.","Copy the exact integer result."] },
  { slug:"scientific-calculator", name:"Scientific Calculator", description:"Use this free scientific calculator for arithmetic, powers, roots, trigonometry, logarithms and factorials. Trigonometric functions use radians.", seoDescription:"Calculate arithmetic, powers, roots, trigonometry, logarithms and factorials with a free online scientific calculator. Trigonometric functions use radians.", category:"Calculator", example:"Enter sin(pi/2), sqrt(81), log(100), or 2^10. Trigonometric functions use radians.", steps:["Enter a mathematical expression using +, -, *, /, %, ^, parentheses or ! for factorial.","Use functions such as sin, cos, tan, sqrt, ln, log, abs and exp with parentheses.","Review the result. Trigonometric functions use radians; factorial supports integers from 0 to 170."], guide:"This calculator supports common scientific operations such as powers, roots, trigonometry, logarithms, factorials and parentheses. Trigonometric functions use radians, so convert degrees before entering an angle if your problem is written in degrees. Use parentheses to make the intended order of operations clear, and check units and significant figures when working on science or engineering problems. Verify important results independently." },
  { slug:"merge-pdf", name:"Merge PDF", description:"Combine multiple PDF files into one document online. Files are processed locally in your browser and are not uploaded.", seoDescription:"Merge 2 to 10 PDF files into one document online. Combine up to 50 MB locally in your browser without uploading files.", category:"Everyday", example:"Select two PDF files and choose Merge PDFs to download one combined document.", steps:["Choose 2 to 10 PDF files with a combined size under 50 MB.","Select Merge PDFs and wait while the pages are combined in your browser.","Download the merged PDF and check the page order."], guide:"Before merging, rename files or arrange them in the order you want readers to see them. Combine only documents you are allowed to share, and open the finished PDF to check page order, orientation and missing pages. Because the merge runs in the browser, processing time depends on the size of the selected documents and the device. Keep your originals until the combined file has been downloaded and checked." },
  { slug:"split-pdf", name:"Split PDF", description:"Extract selected pages from a PDF into a new document. Processing happens locally in your browser.", category:"Everyday", example:"Enter 1,3-5 to extract page 1 and pages 3 through 5 into a new PDF.", steps:["Choose one PDF file smaller than 50 MB.","Enter page numbers or ranges separated by commas, such as 1,3-5.","Select Extract pages and download the new PDF."], guide:"Use page numbers to extract only the sections you need, such as a signed page, a chapter or a set of receipts. Check whether the page range is inclusive and open the exported PDF before sending it. Splitting is useful for reducing the size of a document shared by email or separating personal records, but it does not remove confidential information that remains on the pages you keep." },
  { slug:"url-query-parser", name:"URL Query Parser", description:"Parse a full URL and inspect its origin, path and decoded query parameter values.", category:"Developer", example:"Enter https://example.com/search?q=hello&page=2.", steps:["Paste a complete URL including its scheme.","Review the origin, path and query parameters.","Repeated query keys appear as separate entries."] },
  { slug:"regex-tester", name:"Regex Tester", description:"Test a JavaScript regular expression against sample text and inspect matching strings and capture groups.", category:"Developer", example:"First line: /cat/gi. Next lines: Cat and catalog.", steps:["Enter a regular expression on the first line, such as /cat/gi.","Paste sample text on the lines below.","Review up to 100 matches, their positions and capture groups."] },
  { slug:"jpg-to-pdf", name:"JPG to PDF", description:"Convert multiple JPG or PNG images into a single A4 PDF document. Files are processed locally in your browser.", seoDescription:"Convert JPG and PNG images to a single A4 PDF online. Combine up to 20 images locally in your browser, then download the document.", category:"Everyday", example:"Select several JPG photos and choose Convert to PDF to create one document.", steps:["Choose one or more JPG or PNG images, up to 20 files and 50 MB combined.","Select Convert to PDF. Each image is placed on an A4 page while preserving its aspect ratio.","Download the PDF and check the page order."], guide:"Add images in the order they should appear in the document. The converter places JPG and PNG images onto A4 PDF pages while preserving their aspect ratio, so images with different shapes may have whitespace around them. Review the PDF before printing or submitting it: check that text is readable, pages are upright and no important edge has been cropped. This is useful for receipts, scanned notes and photo-based forms." },
  { slug:"url-extractor", name:"URL Extractor", description:"Find unique HTTP and HTTPS links in text while trimming common trailing punctuation.", category:"Text", example:"Paste a note containing https://example.com/docs to extract its URL.", steps:["Paste text containing web links.","Review the unique HTTP or HTTPS URLs.","Copy the extracted links."] },
  { slug:"hashtag-extractor", name:"Hashtag Extractor", description:"Extract unique hashtags, including Unicode letters and numbers, from social content.", category:"Text", example:"Paste a caption such as New launch #Tech #भारत to extract both hashtags.", steps:["Paste your caption or social post.","Review the unique hashtags in their original spelling.","Copy the list into your content workflow."] },
  { slug:"image-format-converter", name:"Image Format Converter", description:"Convert JPG, PNG and WebP images to another common image format. Processing happens locally in your browser.", category:"Everyday", example:"Choose a PNG image, select WebP as the output format, and download the converted file.", steps:["Choose a JPG, PNG or WebP image smaller than 20 MB and 40 megapixels.","Select JPG, PNG or WebP as the output format and adjust quality when available.","Select Convert image and download the converted file."] },
  { slug:"html-tag-stripper", name:"HTML Tag Stripper", description:"Remove HTML markup and return readable body text while excluding script and style content.", category:"Developer", example:"Paste a snippet such as <p>Hello <strong>world</strong></p>.", steps:["Paste an HTML fragment or document.","Review the readable text with markup removed.","Copy the cleaned text."] },
  { slug:"unicode-inspector", name:"Unicode Inspector", description:"Inspect each Unicode code point, decimal value and UTF-16 code unit in a string.", category:"Developer", example:"Enter A😊 to inspect the Latin letter and emoji code points.", steps:["Paste the characters you want to inspect.","Review each character's index and Unicode code point.","Use the UTF-16 values when debugging text encoding."] },
  { slug:"line-difference-checker", name:"Line Difference Checker", description:"Compare two text blocks and list lines that appear only in the first or second block.", category:"Text", example:"Enter the first text, then a line containing ---, then the second text.", steps:["Paste the first text block.","Add a line containing exactly --- as the separator.","Paste the second text block and review unique lines on each side."] },
  { slug:"my-ip-address", name:"My IP Address", description:"Check your public IP address online with one click. The lookup is provided by ipify.", category:"Everyday", example:"Select Show my IP to see the public IP address that websites can see.", steps:["Select Show my IP to request your public IP address.","Review the returned IPv4 or IPv6 address.","Copy the address if you need it for a network or support task."] },
  { slug:"length-converter", name:"Length Converter", description:"Convert length values between metric and imperial units.", category:"Everyday", example:"Enter value, source unit, target unit (example: 10, km, mi).", steps:["Enter a value, source unit and target unit separated by commas (example: 2, km, mi).","Use supported codes such as mm, cm, m, km, in, ft, yd or mi.","Review the converted length and change either unit to convert again."] },
  { slug:"weight-converter", name:"Weight Converter", description:"Convert mass and weight values between common metric and imperial units.", category:"Everyday", example:"Enter value, source unit, target unit (example: 70, kg, lb).", steps:["Enter a value, source unit and target unit (example: 5, kg, lb).","Use mg, g, kg, oz, lb or tonne.","Review the converted mass."] },
  { slug:"volume-converter", name:"Volume Converter", description:"Convert liquid and volume measurements between common units.", category:"Everyday", example:"Enter value, source unit, target unit (example: 2, l, gal).", steps:["Enter a value, source unit and target unit (example: 2, l, cup).","Use ml, l, m3, tsp, tbsp, cup, pt, qt or gal.","Review the converted volume."] },
  { slug:"area-converter", name:"Area Converter", description:"Convert area measurements such as square metres, square feet, acres and hectares.", category:"Everyday", example:"Enter value, source unit, target unit (example: 100, m2, ft2).", steps:["Enter a value, source unit and target unit (example: 1, acre, m2).","Use m2, km2, ft2, yd2, acre or ha.","Review the converted area."] },
  { slug:"speed-converter", name:"Speed Converter", description:"Convert speed between metres per second, kilometres per hour, miles per hour and knots.", category:"Everyday", example:"Enter value, source unit, target unit (example: 100, km/h, mph).", steps:["Enter a value, source unit and target unit (example: 60, mph, km/h).","Use m/s, km/h, mph or kn.","Review the converted speed."] },
  { slug:"data-storage-converter", name:"Data Storage Converter", description:"Convert bytes, kilobytes, megabytes, gigabytes and terabytes using binary multiples.", category:"Everyday", example:"Enter value, source unit, target unit (example: 1, GB, MB).", steps:["Enter a value, source unit and target unit (example: 1, GB, MB).","Use B, KB, MB, GB or TB; conversions use binary multiples.","Review the converted data size."] },
  { slug:"time-zone-converter", name:"Time Zone Converter", description:"Convert a date and time into another IANA time zone.", category:"Everyday", example:"Enter local date-time, IANA time zone (example: 2026-11-29T12:00, America/New_York).", steps:["Enter a date and time, then a comma and an IANA time-zone name (example: 2026-11-29T09:00, Europe/London).","Use a region/city zone such as Asia/Kolkata or America/New_York.","Review the localized date and time; daylight-saving rules are applied by the browser."] },
  { slug:"world-clock", name:"World Clock", description:"See the current local time in one or more cities using IANA time-zone names.", category:"Everyday", example:"Enter time zones separated by commas (example: Asia/Kolkata, Europe/London, America/New_York).", steps:["Enter one or more IANA time-zone names separated by commas (example: Asia/Kolkata, Europe/London, America/New_York).","Use the standard region/city format for each time zone.","Compare the live local times; invalid zone names are reported."] },
  { slug:"countdown-calculator", name:"Countdown Calculator", description:"Calculate the days, hours and minutes remaining until a target date and time.", category:"Everyday", example:"Enter a future date-time (example: 2026-12-31T23:59).", steps:["Enter a future date and time in a browser-readable format (example: 2026-12-31T23:59).","Review the remaining days, hours and minutes.","Use a future date and time; past dates are rejected."] },
  { slug:"work-hours-calculator", name:"Work Hours Calculator", description:"Calculate elapsed work hours between start and end times after subtracting a break.", category:"Everyday", example:"Enter start time, end time, break minutes (example: 09:00, 17:30, 30).", steps:["Enter start time, end time and break length in minutes (example: 09:00, 17:30, 30).","Use 24-hour HH:MM times; overnight shifts are supported.","Review the net hours after subtracting the break."] },
  { slug:"business-days-calculator", name:"Business Days Calculator", description:"Count weekdays between two dates, excluding Saturdays and Sundays.", category:"Everyday", example:"Enter start date, end date (example: 2026-11-01, 2026-11-30).", steps:["Enter two dates separated by a comma using YYYY-MM-DD (example: 2026-11-01, 2026-11-30).","The count includes weekdays from both endpoints when they are weekdays.","Weekends are excluded; public holidays are not excluded."] },
  { slug:"week-number-calculator", name:"Week Number Calculator", description:"Find the ISO week number and year for a calendar date.", category:"Everyday", example:"Enter a date in YYYY-MM-DD format (example: 2026-11-29).", steps:["Enter a calendar date in YYYY-MM-DD format (example: 2026-11-29).","Review the ISO week number and ISO week-year.","Change the date to check another week."] },
  { slug:"fuel-cost-calculator", name:"Fuel Cost Calculator", description:"Estimate a trip's fuel cost from distance, vehicle mileage and fuel price.", category:"Everyday", example:"Enter distance in km, mileage in km/l, fuel price per litre (example: 350, 18, 105).", steps:["Enter distance in kilometres, vehicle mileage in km/L and fuel price per litre (example: 350, 18, 105).","Review the estimated litres required and total fuel cost.","Change distance, mileage or fuel price to compare trips."] },
  { slug:"electricity-cost-calculator", name:"Electricity Cost Calculator", description:"Estimate electricity usage and cost from appliance wattage and daily use.", category:"Everyday", example:"Enter watts, hours per day, days, price per kWh (example: 100, 5, 30, 8).", steps:["Enter appliance power in watts, hours used per day, number of days and price per kWh (example: 100, 5, 30, 8).","Review total energy use in kWh and the estimated electricity cost.","Use your actual tariff per kWh for a closer estimate."] },
  { slug:"split-bill-calculator", name:"Split Bill Calculator", description:"Split a bill evenly among people and optionally include a tip percentage.", category:"Everyday", example:"Enter bill amount, people, tip percent (example: 1200, 4, 10).", steps:["Enter bill amount, number of people and tip percentage (example: 1200, 4, 10).","Review the total including tip and each person's equal share.","Change the number of people or tip rate to compare splits."] },
  { slug:"unit-price-calculator", name:"Unit Price Calculator", description:"Compare a product's price per unit from its total price and quantity.", category:"Everyday", example:"Enter total price, quantity (example: 250, 5).", steps:["Enter total price and quantity (example: 250, 5).","Review the calculated price per unit.","Use the same measurement unit when comparing products."] },
  { slug:"currency-converter", name:"Currency Converter", description:"Convert between major world currencies using daily reference exchange rates from Frankfurter. No API key or account is required.", seoDescription:"Convert major world currencies using daily reference exchange rates from Frankfurter. View the rate date; results are not live trading quotes.", category:"Everyday", example:"Enter 100, choose USD as the source and EUR as the target to see an indicative conversion.", steps:["Enter the amount you want to convert.","Choose the source and target currencies from the list.","Review the converted amount, exchange rate and rate date. Rates are indicative reference rates, not live cash or trading quotes."], guide:"The result uses a reference exchange rate supplied by the Frankfurter service and shows the rate date; it is not a live trading quote or a guaranteed cash-exchange price. Banks, card networks and money-transfer providers may add fees or use different rates. For budgeting or travel planning, compare the displayed reference value with the amount your provider will actually charge before making a payment." },
  { slug:"markup-calculator", name:"Markup Calculator", description:"Calculate a selling price after applying a markup percentage to cost.", category:"Everyday", example:"Enter cost, markup percent (example: 800, 25).", steps:["Enter the base cost and markup percentage (example: 500, 20).","Review the markup amount and calculated selling price.","This is markup on cost, not profit margin on the selling price."] },
  { slug:"profit-margin-calculator", name:"Profit Margin Calculator", description:"Calculate gross profit and profit margin from cost and selling price.", category:"Everyday", example:"Enter cost, selling price (example: 600, 900).", steps:["Enter cost and selling price separated by a comma (example: 600, 900).","Review gross profit and profit margin as a percentage of the selling price.","If selling price is zero, the margin is shown as unavailable."] },
  { slug:"break-even-calculator", name:"Break-even Calculator", description:"Estimate units needed to cover fixed costs using price and variable cost per unit.", category:"Everyday", example:"Enter fixed costs, selling price per unit, variable cost per unit (example: 10000, 100, 60).", steps:["Enter fixed costs, selling price per unit and variable cost per unit (example: 10000, 500, 300).","Review the minimum whole number of units required to break even.","Selling price must be higher than variable cost per unit."] },
  { slug:"gst-calculator", name:"GST Calculator", description:"Calculate GST amount and total price from a base amount and GST rate.", category:"Everyday", example:"Enter base amount, GST percent (example: 1000, 18).", steps:["Enter the pre-tax amount and GST rate (example: 1000, 18).","Review the GST amount and total including tax.","This adds GST to the base amount; it does not calculate an inclusive-price breakdown. GST rules vary by jurisdiction."], guide:"GST calculations depend on whether the entered amount is tax-exclusive or tax-inclusive and on the rate that applies to the supply. This calculator estimates tax from a base amount and rate; it does not determine the correct legal rate, exemptions, place of supply or invoice treatment. Verify current local tax rules and invoice requirements before filing or billing." },
  { slug:"vat-calculator", name:"VAT Calculator", description:"Calculate VAT amount and total price from a base amount and VAT rate.", category:"Everyday", example:"Enter base amount, VAT percent (example: 100, 20).", steps:["Enter the pre-tax amount and VAT rate (example: 1000, 20).","Review the VAT amount and total including tax.","This adds VAT to the base amount; it does not calculate an inclusive-price breakdown. VAT rules vary by jurisdiction."] },
  { slug:"number-to-words-converter", name:"Number to Words Converter", description:"Convert whole numbers into English words for writing amounts and documents.", category:"Everyday", example:"Enter a whole number from 0 to 999999999 (example: 123456).", steps:["Enter a whole number from 0 to 999,999,999.","Review the English words for the number.","Decimals, negative values and numbers above the supported limit are not accepted."] },
  { slug:"pdf-compressor", name:"PDF Compressor", description:"Create a smaller image-based PDF in your browser by rasterizing pages and recompressing them as JPEG images. The tool verifies the output file size before calling it compressed.", seoDescription:"Compress a PDF online in your browser and compare file sizes. Pages are flattened to images, so selectable text is not preserved.", category:"Everyday", example:"Choose a scanned PDF, select a quality preset, and compare the generated PDF size with the original.", steps:["Choose a PDF up to 20 MB and 20 pages.","Select a quality preset. Pages are flattened to JPEG images, so selectable text and vector detail are not preserved.","Start compression and download only if the resulting PDF is measurably smaller than the original."], guide:"This tool reduces PDF size by rendering each page to a JPEG image and rebuilding the document. That approach can be useful for scanned pages and image-heavy files, but it is not lossless compression: selectable text, searchable text layers, vector graphics, links and some accessibility features are not preserved. Choose a quality preset and compare the result with the original before sharing it. The tool only calls the result compressed when the output file is measurably smaller. Keep the original PDF if you need to search, copy, edit or archive its contents." },
  { slug:"pdf-to-jpg", name:"PDF to JPG", description:"Convert selected PDF pages into JPG or PNG images in your browser. Files stay on your device.", category:"Everyday", example:"Choose a PDF, select JPG or PNG, and export all pages or a page range as separate image downloads.", steps:["Choose a PDF file up to 20 MB and 20 pages.","Select JPG or PNG and enter all pages or a range such as 1-3.","Convert the pages and download each image separately."], guide:"PDF pages are rendered into separate image files in your browser. The tool is intended for selected pages and applies limits of 20 MB per PDF, 20 pages and 16 megapixels per page to help protect browser memory. Higher output resolution creates larger images and can take longer on phones. If a page contains small text, zoom in on the exported JPG before using it in a report or sharing it." },
  { slug:"binary-calculator", name:"Binary Calculator", description:"Perform basic arithmetic and bitwise operations on binary numbers.", category:"Developer", example:"Enter binary value, operator, binary value (example: 1010 + 11). Operators: + - * / % & | ^ << >>.", steps:["Enter a binary number, an operator and a second binary number (example: 1010 + 11).","Supported operators include +, -, *, /, %, &, |, ^, << and >>.","Review the binary result; division by zero is rejected."] },
  { slug:"ipv4-address-validator", name:"IPv4 Address Validator", description:"Check whether an IPv4 address is correctly formatted and within valid octet ranges.", category:"Developer", example:"Enter an IPv4 address (example: 192.168.1.1).", steps:["Enter an IPv4 address in dotted-decimal format (example: 192.168.1.1).","Each of the four octets must contain a number from 0 to 255.","Review whether the address is valid."] },
  { slug:"ipv6-address-validator", name:"IPv6 Address Validator", description:"Check whether an IPv6 address is accepted by the browser's URL parser.", category:"Developer", example:"Enter an IPv6 address (example: 2001:db8::1).", steps:["Enter an IPv6 address (example: 2001:db8::1).","Use hexadecimal groups separated by colons; :: can compress consecutive zero groups.","Review the format validation result."] },
  { slug:"mac-address-formatter", name:"MAC Address Formatter", description:"Normalize a MAC address into uppercase colon-separated hexadecimal pairs.", category:"Developer", example:"Enter a MAC address (example: aabb.ccdd.eeff or AA-BB-CC-DD-EE-FF).", steps:["Enter a MAC address containing 12 hexadecimal digits (example: AA:BB:CC:DD:EE:FF).","Common colon, dash and dot separators are accepted.","Copy the normalized uppercase, colon-separated address."] },
  { slug:"ip-subnet-calculator", name:"IP Subnet Calculator", description:"Calculate IPv4 network, broadcast, mask and usable host range from CIDR notation.", category:"Developer", example:"Enter an IPv4 address with CIDR prefix (example: 192.168.1.10/24).", steps:["Enter an IPv4 address with a CIDR prefix (example: 192.168.1.10/24).","Review the network address, subnet mask, broadcast address and host count.","Use a prefix from /0 to /32."] },
  { slug:"cron-expression-validator", name:"Cron Expression Validator", description:"Check the basic five-field cron expression format and explain each field.", seoDescription:"Validate a five-field cron expression online. Check minutes, hours, day, month and weekday syntax with Utilora’s free cron expression validator.", category:"Developer", example:"Enter minute hour day-of-month month day-of-week (example: */5 * * * *).", steps:["Enter five cron fields: minute hour day-of-month month day-of-week (example: */5 * * * *).","Basic wildcards, steps, ranges and comma-separated values are supported.","Review the syntax result; confirm scheduling behavior with your cron service."] },
  { slug:"random-team-generator", name:"Random Team Generator", description:"Shuffle a list of names into a chosen number of balanced teams.", category:"Everyday", example:"First line: number of teams. Following lines: one participant per line.", steps:["Enter the number of teams on the first line, then one participant name per line.","Generate teams; the tool shuffles the names and distributes them as evenly as possible.","Review the team lists and shuffle again if you want another arrangement."] },
  { slug:"coin-flip", name:"Coin Flip", description:"Flip a cryptographically random virtual coin.", category:"Everyday", example:"Enter any note or leave blank, then run the tool again for another flip.", steps:["Open the tool to generate a cryptographically random Heads or Tails result.","Use Flip again to generate a new result without changing your note.","Each result is generated in your browser."] },
  { slug:"dice-roller", name:"Dice Roller", description:"Roll one or more virtual dice with a chosen number of sides.", category:"Everyday", example:"Enter number of dice, number of sides (example: 2, 6).", steps:["Enter the number of dice and number of sides separated by a comma (example: 2, 6).","Choose 1–100 dice and 2–1000 sides per die.","Use Roll again to generate a fresh set of results."] },
] as const;

const toolFaqs: Record<string, { question: string; answer: string }[]> = {
  "word-counter": [
    { question: "What does the word counter measure?", answer: "It reports word and character totals, sentence counts and an estimated reading time so you can review the length of an essay, article, email or social post." },
    { question: "Can I use it for a writing limit?", answer: "Yes. Check the displayed character or word total against the rules of the form, publisher or platform you are preparing content for, because counting rules can vary." },
  ],
  "qr-code-generator": [
    { question: "Does a generated QR code expire?", answer: "A downloaded static QR image does not expire by itself. If it contains a web address, it will continue to point to that same address, so check the destination before printing it." },
    { question: "Is my QR code content uploaded?", answer: "QR generation runs locally in your browser. Test the downloaded PNG with a phone camera before distributing or printing it." },
  ],
  "password-generator": [
    { question: "How long can the password be?", answer: "The generator supports password lengths from 8 to 64 characters. Use a unique password for each account and store it in a trusted password manager." },
    { question: "Is the generated password sent to a server?", answer: "Password generation uses your browser's cryptographic random source and happens locally. Copy the result directly into your password manager and do not share it in chat or email." },
  ],
  "pdf-compressor": [
    { question: "Will the compressed PDF keep selectable text?", answer: "No. This tool rebuilds pages as JPEG images, so text selection, searchable text layers, vector details and some accessibility features are not preserved." },
    { question: "Will every PDF become smaller?", answer: "Not necessarily. The tool checks the output size and only offers it as compressed when the resulting file is measurably smaller than the original." },
  ],
  "merge-pdf": [
    { question: "How many PDF files can I combine?", answer: "You can select 2 to 10 PDF files with a combined size under 50 MB. Arrange the files in the intended order and check the merged document before sharing it." },
    { question: "Are my PDF files uploaded?", answer: "The merge runs locally in your browser; the selected documents are not uploaded by the tool. Processing time depends on file size and your device." },
  ],
  "jpg-to-pdf": [
    { question: "How many images can I convert at once?", answer: "You can select up to 20 JPG or PNG images with a combined size under 50 MB. The images are placed on A4 pages in the order you choose." },
    { question: "Can I keep the image proportions?", answer: "The converter preserves each image's aspect ratio when placing it on an A4 page. Review the downloaded PDF to check page order and readability." },
  ],
  "currency-converter": [
    { question: "Are the exchange rates live?", answer: "The converter uses daily reference rates from Frankfurter, not live trading or guaranteed cash-exchange quotes. Check the displayed rate date and your provider's fees before a transaction." },
    { question: "Is my amount sent to the rate provider?", answer: "The amount is calculated in your browser. The selected currency pair is sent to Frankfurter to retrieve the reference exchange rate." },
  ],
  "text-to-speech": [
    { question: "Are different voices and languages available?", answer: "Available voices, accents and languages depend on the speech engine supplied by your browser and device. Try a short sample to check pronunciation before listening to longer text." },
    { question: "Does text-to-speech work when the tab is closed?", answer: "Keep the page open while speech is playing. Browser and device settings can affect playback and available voices." },
  ],
  "scientific-calculator": [
    { question: "Does the calculator use degrees or radians?", answer: "Trigonometric functions use radians. Convert a degree value to radians before entering it when your problem is written in degrees." },
    { question: "Which scientific operations are supported?", answer: "The calculator supports arithmetic, powers, roots, trigonometric functions, logarithms, absolute values, exponentials and factorials within the tool's stated limits." },
  ],
  "image-compressor": [
    { question: "Which image formats are supported?", answer: "You can choose JPG, PNG or WebP images smaller than 20 MB. The compressor creates a WebP result that you can review and download." },
    { question: "Are my images uploaded?", answer: "Image compression runs locally in your browser. Compare the output visually at its intended display size before replacing or sharing the original." },
  ],

  "json-formatter": [
    { question: "What JSON syntax does the formatter accept?", answer: "Paste a complete JSON value with double-quoted property names and strings, valid commas, and matching braces or brackets. JavaScript object literals with comments or trailing commas are not valid JSON." },
    { question: "Does formatting change the data?", answer: "Formatting adds readable indentation and whitespace; it does not rename fields or change valid JSON values. Check the result in the application or API that will consume it." },
  ],
  "image-resizer": [
    { question: "Which image formats can I resize?", answer: "The resizer accepts JPG, PNG and WebP images. Choose the dimensions you need, then review the output before using it in a design or publishing workflow." },
    { question: "Are my images uploaded for resizing?", answer: "Image resizing is processed locally in your browser. Keep the original file as a backup and check the resized image for sharpness and aspect ratio." },
  ],
  "split-pdf": [
    { question: "Can I extract selected pages from a PDF?", answer: "Yes. Select the pages you want to keep and create a separate PDF containing that selection. Check the page order and content in the downloaded document." },
    { question: "Are my PDF pages uploaded?", answer: "The split operation runs locally in your browser. Processing time depends on the PDF size and your device, so keep the original document until you have checked the result." },
  ],
  "pdf-to-jpg": [
    { question: "Can I convert more than one PDF page?", answer: "You can convert selected PDF pages into image files in your browser. Review the page selection and image output before sharing or printing the files." },
    { question: "Are PDF files sent to a server?", answer: "The conversion runs in your browser and the files stay on your device. Large or complex documents may take longer to render, depending on your device." },
  ],
  "regex-tester": [
    { question: "Which regular expression syntax does the tester use?", answer: "The tester evaluates JavaScript regular expressions, so syntax and flags follow the JavaScript RegExp engine. A pattern supported by another language may behave differently here." },
    { question: "What can I inspect in a match?", answer: "Test your pattern against sample text to inspect matching strings and capture groups. Try edge cases and representative input before relying on a pattern in production code." },
  ],
  "url-encoder": [
    { question: "Should I encode a whole URL or just a parameter?", answer: "Usually encode the individual query parameter value, not the complete URL. Encoding separators such as ?, & and = can change how the browser interprets the address." },
    { question: "Does URL encoding encrypt information?", answer: "No. Percent-encoding makes reserved characters safe to include in URL components; it does not hide or protect the information. Do not put secrets in a URL." },
  ],
  "case-converter": [
    { question: "Which text cases can I convert between?", answer: "Use the converter to change text to uppercase, lowercase, title case or sentence case. Review names, acronyms and product codes because automatic capitalization may not match every style guide." },
    { question: "Will converting case change the words?", answer: "The converter changes letter capitalization rather than rewriting the text. Keep a copy of the original if the exact capitalization of identifiers or codes matters." },
  ],
  "temperature-converter": [
    { question: "Which temperature scales are supported?", answer: "The converter changes values between Celsius and Fahrenheit. Check which scale your source value uses before converting it." },
    { question: "What is the Celsius-to-Fahrenheit formula?", answer: "Multiply a Celsius value by 9/5 and add 32 to get Fahrenheit. To convert Fahrenheit to Celsius, subtract 32 and multiply by 5/9." },
  ],
  "word-frequency-counter": [
    { question: "What does word frequency show?", answer: "It counts repeated words in the text and sorts the most frequent terms to the top. Use the results to spot repetition or review vocabulary in a draft." },
    { question: "Can frequency counts explain search rankings?", answer: "No. A word count is a text-analysis aid, not an SEO score or ranking factor. Write naturally for readers and use the report only to review repetition and wording." },
  ],
  "typing-speed-test": [
    { question: "How is typing speed measured?", answer: "The test reports words per minute (WPM) and typing accuracy over a 60-second session. Results can vary with the passage, keyboard and device." },
    { question: "Should I focus on speed or accuracy?", answer: "Build accuracy first, then increase speed gradually. Repeat tests under similar conditions to compare progress rather than treating one result as a permanent skill rating." },
  ],

  "percentage-calculator": [
    { question: "How do I calculate a percentage of a number?", answer: "Multiply the number by the percentage and divide by 100. For example, 15% of 240 is 36. Enter the percentage first and the total second." },
    { question: "Can I use this to calculate percentage increase or decrease?", answer: "This tool calculates a percentage of a value. To compare an old value with a new one, use a percentage-change calculation and keep the original value as the baseline." },
  ],
  "bmi-calculator": [
    { question: "How is adult BMI calculated?", answer: "BMI is weight in kilograms divided by height in metres squared. This calculator accepts centimetres and kilograms and returns a broad adult screening estimate." },
    { question: "Can BMI diagnose whether someone is healthy?", answer: "No. BMI is a screening measure, not a diagnosis or a direct measure of body fat. It is not interpreted the same way for children and teenagers, and individual health context matters." },
  ],
  "age-calculator": [
    { question: "How does the age calculator count years, months and days?", answer: "It compares the entered birth date with today's calendar date and reports the elapsed calendar years, months and days rather than dividing total days by 365." },
    { question: "Which date format should I enter?", answer: "Use YYYY-MM-DD, such as 2000-05-17. This year-month-day format avoids confusion between regional day-first and month-first date formats." },
  ],
  "discount-calculator": [
    { question: "How do I calculate the sale price after a discount?", answer: "Enter the original price and discount percentage. The calculator shows the amount saved and subtracts it from the original price to estimate the sale price." },
    { question: "Does the result include tax or delivery fees?", answer: "No. The displayed discounted price is before any additional tax, shipping, service charge or retailer-specific checkout adjustment. Check the final price with the seller." },
  ],
  "tip-calculator": [
    { question: "How is the tip amount calculated?", answer: "The tip is the bill amount multiplied by the tip percentage and divided by 100. The total adds that tip to the entered bill amount." },
    { question: "Can I split the bill between several people?", answer: "This calculator returns the tip and total for the bill. To split it, divide the final total by the number of people and agree whether taxes or service charges are included in the tip base." },
  ],
  "compound-interest-calculator": [
    { question: "What does compounding frequency change?", answer: "Compounding frequency controls how often interest is added to the balance. With the same stated annual rate and term, more frequent compounding can produce a different estimated ending balance." },
    { question: "Does the estimate include deposits, fees or taxes?", answer: "The estimate uses the entered principal, annual rate, duration and compounding frequency. It does not account for additional deposits, withdrawals, fees or taxes unless those are separately included." },
  ],
  "loan-payment-calculator": [
    { question: "What information is needed to estimate a monthly loan payment?", answer: "Enter the amount borrowed, annual interest rate and repayment term in years. The calculator estimates a regular payment and the total interest under those assumptions." },
    { question: "Will this match the lender's final repayment schedule?", answer: "Not necessarily. The estimate may exclude fees, insurance, taxes, variable-rate changes and lender-specific rounding. Compare it with the official repayment schedule before making a borrowing decision." },
  ],
  "mortgage-calculator": [
    { question: "Which costs are included in the mortgage estimate?", answer: "The estimate includes monthly principal and interest, plus optional annual property tax and home insurance when entered. It excludes costs such as HOA fees, mortgage insurance and closing costs." },
    { question: "Is the mortgage payment guaranteed to stay the same?", answer: "No. The estimate assumes the entered loan terms and rate. Adjustable rates, escrow changes, fees and lender rules can change the actual payment over time." },
  ],
  "json-minifier": [
    { question: "Does minifying JSON change its values?", answer: "For valid JSON, minification removes unnecessary whitespace while preserving the data structure and values. It does not validate the document against an API or application schema." },
    { question: "Is minified JSON the same as compressed JSON?", answer: "No. Minification removes formatting whitespace; transport compression such as gzip or Brotli is a separate process that can reduce the transmitted byte size further." },
  ],
  "url-slug-generator": [
    { question: "What makes a good URL slug?", answer: "Use a short, readable phrase that clearly describes the page, with lowercase words separated by hyphens. Avoid unnecessary filler and details likely to become outdated." },
    { question: "Can I change a slug after publishing a page?", answer: "You can, but changing a live URL may break existing links. Add a permanent redirect from the old address, update internal links and canonical references, and refresh the sitemap." },
  ],
  "html-entity-decoder": [
    { question: "What is an HTML entity?", answer: "An HTML entity is a character reference used to represent reserved characters or symbols in markup. Examples include &amp; for an ampersand and &lt; for a less-than sign." },
    { question: "Is decoded text safe to insert directly into a web page?", answer: "Not automatically. If decoded text is inserted as HTML, treat it as untrusted input and escape or safely render it to prevent markup injection and cross-site scripting." },
  ],
  "random-number-generator": [
    { question: "Are the minimum and maximum values included?", answer: "Yes. The tool generates a whole number within the entered inclusive range, so either endpoint can be returned." },
    { question: "Can I use the result for a lottery or security decision?", answer: "Use this tool for casual choices, examples and testing. Regulated drawings, audits and security-sensitive selections may require a documented and independently reviewed randomization process." },
  ],
  "date-difference-calculator": [
    { question: "Does the date difference include both start and end dates?", answer: "The result is the elapsed calendar-day difference between the two dates; it does not automatically count both endpoints as inclusive days." },
    { question: "Which date format is accepted?", answer: "Enter each date in YYYY-MM-DD format. For contracts, billing or official deadlines, confirm whether the applicable rule counts the first day, last day, weekends or public holidays." },
  ],
  "hashtag-extractor": [
    { question: "Does the extractor keep duplicate hashtags?", answer: "It extracts unique hashtags, preserving their original spelling. Repeated uses of the same hashtag are not listed as separate entries." },
    { question: "Can it extract hashtags written in non-English scripts?", answer: "The tool supports Unicode letters and numbers, so hashtags can include many non-English characters. Review the output for platform-specific formatting and spelling." },
  ],
  "number-to-words-converter": [
    { question: "What number range is supported?", answer: "The converter accepts whole numbers from 0 to 999,999,999 and writes the result in English words." },
    { question: "Can I convert decimals or negative amounts?", answer: "No. The current tool is for whole numbers in its supported range; decimals, negative values and larger numbers are not accepted." },
  ],

  "cron-expression-validator": [
    { question: "What do the five cron fields mean?", answer: "The standard five fields are minute, hour, day of month, month and day of week, in that order. For example, */5 * * * * means every five minutes. Confirm the exact syntax supported by your scheduler before deploying a job." },
    { question: "Does a valid expression guarantee the job runs at the expected local time?", answer: "No. The scheduler's timezone, daylight-saving rules and implementation affect execution time. Check the timezone configured in the service that will run the expression." },
  ],
  "dice-roller": [
    { question: "Can I roll more than one die?", answer: "Yes. Enter the number of dice and the number of sides, such as 2, 6 for two six-sided dice. The tool displays individual results and their total." },
    { question: "Are all sides equally likely?", answer: "The virtual roller is intended for casual games and demonstrations. Use a documented, independently verifiable random process when a result affects a regulated contest, prize or other high-stakes decision." },
  ],
  "line-difference-checker": [
    { question: "How do I separate the two text blocks?", answer: "Paste the first block, put a line containing exactly three hyphens (---) between them, then paste the second block. The report shows lines found only on each side." },
    { question: "Does it compare every character in a line?", answer: "The tool compares lines as text entries. It is useful for spotting added or removed lines, but it is not a character-by-character diff and may treat whitespace or punctuation changes as differences." },
  ],
  "online-stopwatch": [
    { question: "Can I pause and resume without losing the elapsed time?", answer: "Yes. Pause stops the displayed elapsed time, and Start resumes timing from the saved value. Reset clears the elapsed time." },
    { question: "Will the stopwatch keep accurate time if I switch apps?", answer: "Browser tabs and mobile operating systems can throttle background activity. For a critical measurement, keep the page active or use a dedicated timing device." },
  ],
  "random-list-picker": [
    { question: "How should I format my list?", answer: "Enter one choice per line. Remove blank lines and check repeated entries if each option should have an equal chance of being selected." },
    { question: "Can I pick a winner for an official contest?", answer: "Use this tool for casual choices and classroom activities. For a prize draw or official contest, use a documented selection process that meets the applicable rules and can be independently audited." },
  ],
  "sort-lines": [
    { question: "Does the sorter keep each item on its own line?", answer: "Yes. Enter one item per line; the output keeps the entries on separate lines in case-insensitive alphabetical order." },
    { question: "Does alphabetical sorting follow every language's dictionary rules?", answer: "Not necessarily. Accents, punctuation, numeric prefixes and non-Latin scripts can have locale-specific ordering rules. Review the result when language-specific collation matters." },
  ],

};


export function generateStaticParams() {
  return tools.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const tool = tools.find((item) => item.slug === slug);
  if (!tool) return { title: "Tool not found | Utilora" };
  const fallbackDescription = "seoDescription" in tool
    ? tool.seoDescription
    : tool.description.length <= 155
      ? tool.description
      : tool.description.slice(0, 152).replace(/\s+\S*$/, "") + "...";
  let publishedOverride: { title?: string; description?: string } | null = null;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (supabaseUrl && supabaseAnonKey) {
    try {
      const query = new URLSearchParams({
        select: "title,description",
        page_path: "eq./tools/" + tool.slug,
        limit: "1",
      });
      const response = await fetch(
        supabaseUrl.replace(/\/$/, "") + "/rest/v1/utilora_seo_metadata_overrides?" + query.toString(),
        { headers: { apikey: supabaseAnonKey, Authorization: "Bearer " + supabaseAnonKey }, cache: "no-store" },
      );
      if (response.ok) {
        const rows = await response.json();
        if (Array.isArray(rows) && rows.length === 1) publishedOverride = rows[0];
      }
    } catch {
      // Keep the reviewed in-code metadata if the optional override service is unavailable.
    }
  }
  const fallbackTitle = "Free " + tool.name + (tool.name.toLowerCase().includes("online") ? "" : " Online");
  const pageTitle = publishedOverride?.title || fallbackTitle;
  const metaDescription = publishedOverride?.description || fallbackDescription;
  return {
    title: pageTitle,
    description: metaDescription,
    alternates: { canonical: "/tools/" + tool.slug },
    openGraph: { title: pageTitle + " | Utilora", description: metaDescription, type: "website" },
    twitter: { card: "summary_large_image", title: pageTitle + " | Utilora", description: metaDescription },
  };
}

export default async function ToolPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const tool = tools.find((item) => item.slug === slug);
  if (!tool) notFound();

  const related = tools.filter((item) => item.category === tool.category && item.slug !== tool.slug).slice(0, 4);
  const publishedInternalLinks = await getPublishedInternalLinks(slug);
  const privacyAnswer = tool.slug === "currency-converter" ? "The amount is processed in your browser. Only the selected currency pair is sent to Frankfurter to retrieve a reference exchange rate." : tool.slug === "my-ip-address" ? "Selecting the lookup sends a request to ipify, which necessarily sees your public IP address. Utilora does not receive or store the address." : tool.slug === "text-to-speech" ? "Your text is passed to your browser or device speech engine. Voice availability and processing depend on that browser and device; do not use sensitive text." : "The current interactive utility is designed to process its input in your browser. Avoid entering sensitive information into any online tool.";
  const siteUrl = "https://utilora-99y8.vercel.app";
  const specificFaqs = toolFaqs[tool.slug] ?? [
    {
      question: `What can I use the ${tool.name.toLowerCase()} for?`,
      answer: `${tool.description} ${tool.example}`,
    },
    {
      question: `How do I use the ${tool.name.toLowerCase()}?`,
      answer: tool.steps.join(" "),
    },
  ];
  const visibleFaqs = [
    {
      question: `Is the ${tool.name.toLowerCase()} free?`,
      answer: "Yes. Utilora provides this tool free to use and does not require an account.",
    },
    {
      question: "Do I need to install anything?",
      answer: "No installation is required. Use a modern web browser on a phone, tablet or computer.",
    },
    {
      question: "Is my input uploaded?",
      answer: privacyAnswer,
    },
    ...specificFaqs,
  ];
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: tool.name,
    applicationCategory: "UtilitiesApplication",
    operatingSystem: "Any",
    isAccessibleForFree: true,
    description: tool.description,
    url: siteUrl + "/tools/" + tool.slug,
    inLanguage: "en",
    featureList: [...tool.steps],
    isPartOf: { "@type": "WebSite", name: "Utilora", url: siteUrl },
  };
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      { "@type": "ListItem", position: 2, name: tool.category + " Tools", item: siteUrl + "/categories/" + tool.category.toLowerCase() },
      { "@type": "ListItem", position: 3, name: tool.name, item: siteUrl + "/tools/" + tool.slug },
    ],
  };

  return (
    <main id="main-content" tabIndex={-1} className="shell max-w-4xl py-10 md:py-14">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <nav aria-label="Breadcrumb" className="text-sm text-slate-500">
        <Link href="/" className="font-semibold text-green-700 hover:underline">Home</Link>
        <span aria-hidden="true" className="mx-2">/</span>
        <Link href={"/categories/" + tool.category.toLowerCase()} className="font-semibold text-green-700 hover:underline">{tool.category} tools</Link>
        <span aria-hidden="true" className="mx-2">/</span>
        <span aria-current="page">{tool.name}</span>
      </nav>
      <section className="tool-detail-hero mt-8">
        <div className="tool-detail-icon"><ToolIcon slug={tool.slug}/></div>
        <div className="min-w-0">
          <div className="text-xs font-bold uppercase tracking-[.16em] text-green-700">{tool.category} · Free online tool</div>
          <h1 className="font-display mt-2 text-4xl font-bold tracking-tight md:text-5xl">{tool.name}</h1>
          <p className="mt-4 max-w-2xl text-base leading-8 text-slate-600">{tool.description}</p>
          <Link href={"/?tool="+tool.slug+"#toolbox"} className="primary mt-5 inline-flex items-center">Open interactive tool</Link>
          <p className="creator-credit creator-credit-on-light mt-4"><span className="creator-credit-label">CREATED BY</span><strong>Ritesh Editz</strong><span className="creator-credit-spark" aria-hidden="true">✦</span><span className="creator-credit-note">Part of Utilora’s free online toolkit</span></p>
        </div>
      </section>
      <section className="mt-8"><UtiloraApp initialTool={tool.slug} workspaceOnly /></section>
      <section className="mt-12">
        <h2 className="font-display text-2xl font-bold">How to use this tool</h2>
        <ol className="mt-5 list-decimal space-y-3 pl-6 leading-7 text-slate-600">
          {tool.steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
      </section>
      <section className="tool-content-card mt-10 rounded-2xl border border-slate-200 p-6">
        <h2 className="font-display text-xl font-bold">Example</h2>
        <p className="mt-3 leading-7 text-slate-600">{tool.example}</p>
      </section>
      {(("guide" in tool && tool.guide) || toolGuides[tool.slug]) && <section className="mt-10 rounded-2xl border border-slate-200 p-6">
        <h2 className="font-display text-xl font-bold">Practical tips and things to know</h2>
        <p className="mt-3 leading-7 text-slate-600">{"guide" in tool && tool.guide ? tool.guide : toolGuides[tool.slug]}</p>
      </section>}
      <section className="mt-10">
        <h2 className="font-display text-2xl font-bold">Frequently asked questions</h2>
        {visibleFaqs.map((faq) => (
          <div key={faq.question}>
            <h3 className="mt-6 font-bold">{faq.question}</h3>
            <p className="mt-2 leading-7 text-slate-600">{faq.answer}</p>
          </div>
        ))}
      </section>
      {related.length > 0 && <section className="mt-12 border-t border-slate-200 pt-8"><h2 className="font-display text-2xl font-bold">Related free tools</h2><ul className="mt-4 grid gap-3 sm:grid-cols-2">{related.map((item) => <li key={item.slug}><Link className="text-green-700 font-semibold hover:underline" href={"/tools/" + item.slug}>{item.name} →</Link><p className="mt-1 text-sm text-slate-500">{item.description}</p></li>)}</ul></section>}
      {publishedInternalLinks.length > 0 && <section className="mt-12 border-t border-slate-200 pt-8">
        <h2 className="font-display text-2xl font-bold">Recommended tools</h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">More useful tools selected for this topic.</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {publishedInternalLinks.filter((item) => item.target_path !== "/tools/" + slug).map((item) => (
            <li key={item.target_path}>
              <Link className="text-green-700 font-semibold hover:underline" href={item.target_path}>{item.anchor_text} →</Link>
            </li>
          ))}
        </ul>
      </section>}
      <p className="mt-12 border-t border-slate-200 pt-6 text-sm leading-6 text-slate-500">Utilora provides free online tools for everyday digital tasks. Created by Ritesh Editz. Verify important outputs independently.</p>
    </main>
  );
}
