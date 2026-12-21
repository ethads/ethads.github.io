// Buyer-facing summaries of the checked fictional fixtures.
const details=Object.fromEntries(`
webhook-retries|A booking notification arrives twice. Another arrives twice with different amounts.|One event goes through; the conflicting event waits for review.|What arrived|What happens next|Identical repeat → Ignore the extra copy; Same event ID, different amounts → Ask someone to check|Prevents two jobs being opened from the same notification without guessing which amount is right.
quote-rescue|Four quotes are open, but only one customer is still waiting for a reminder.|Send one reminder, not four.|Customer response|Office action|Accepted → Hand to the booking owner; No reply → Follow up; Asked to talk → Call back; Disputed → Review before chasing|The office can see who needs a call and who should be left alone.
lead-routing|Three enquiries land in a shared inbox. One has no postcode.|A plumbing enquiry reaches the right team; the incomplete one stays visible.|Enquiry|Destination|Plumbing with postcode → Plumbing desk; Electrical with no postcode → Manual review; Cleaning with postcode → General enquiries|The team gets an owner for each enquiry instead of relying on someone to notice it.
office-queue|Three emails arrive: a late action, an action due today and a note for reference.|The late action goes first; the FYI stays out of the work queue.|Inbox item|Priority|Overdue action → Do first; Due today → Next action; FYI only → Read, no task|Shows what needs doing without making every message a task.
crm-hygiene|Two different names share one email address and another contact has no usable address.|Nothing imports until the office resolves both issues.|Import issue|Decision|Kim and Jo share one address → Check who owns it; Ari has no valid address → Ask for a correction|Keeps a mail merge from assigning the wrong name to a contact.
form-check|A form rejects blank submissions and shows a confirmation, but the team cannot find the test message.|Hold release: the confirmation screen is not proof the inbox received it.|Evidence supplied|Result|Invalid submission blocked → Pass; Confirmation screen appeared → Pass; Matching inbox receipt → Not found|Makes clear which check failed and why the site is not ready. It reads test results; it does not send a test.
web-audit|A sample landing page has a working call to action but runs off the edge of a phone screen.|Fix the phone layout first. Then clean up the page headings and canonical URL.|Observation|Priority|Content spills off screen → Fix before launch; Two main headings → Tidy next; No preferred page address → Add canonical URL|Turns a checklist into a repair list. The observations are supplied, not collected from a live site.
price-estimator|A three-hour job needs materials. The customer wants a range before booking.|The estimate is $279–$306.90, with labour and materials shown separately.|Cost component|Demo amount|Labour: 3 hours at $85 → $255.00; Materials → $24.00; Allowance at the upper end → $27.90|Makes the range explainable. It is not a quote and does not calculate GST.
release-evidence|A site looks right on mobile, but the owner's ability to submit has not been verified.|Hold the release until the owner submission test is checked.|Check|Release decision|Mobile layout passed → Ready on this check; Owner submission unverified → Blocks release; Footer styling failed → Optional follow-up|Separates a genuine go-live risk from a cosmetic issue.
mail-variants|Jamie hasn't responded to a drain repair quote. A simple nudge is enough.|A short, specific reminder is drafted. Nothing is sent.|Context|Draft|Subject → Checking in on quote Q-204; Opening → Hi Jamie, just checking whether you had any questions about the drain repair quote.|Gives the office something useful to send without treating an accepted quote as overdue.
campaign-check|A guide is shared on LinkedIn. The team wants to tell those visits apart from other traffic.|The link keeps its existing referral tag and gains three consistent tracking labels.|Label|Value|Source → LinkedIn; Channel → Organic social; Campaign → December quote guide|Makes later traffic reporting easier. The sample does not record visits or sales.
social-read|The invoice tip reached more people than the quote checklist. Which was more useful to those who saw it?|The checklist attracted more saves and shares per person reached.|Post|Saves and shares per 100 reached|Quote checklist → 10; Invoice tip → 4; Unpublished draft → Not measured|Shows which post to test again without calling engagement revenue.
presentation|The team needs three slides for a weekly meeting, with a decision at the end.|The outline ends with a specific decision, not another status slide.|Slide|What it says|Work received → 18 items; Work completed → 12 items; Decision needed → Assign an owner for two blockers|Turns activity into a short briefing. This is a slide outline, not a slide file.
wordpress-enquiry|A WordPress site needs a way to show which enquiry details are missing before launch.|The sample enquiry passes local validation. Nothing is sent or stored.|Field|What the prototype checks|Name → Present and within length limit; Email → Looks like an email address; Enquiry → Long enough to be useful|Shows a downloadable shortcode prototype and its checks. It is not verified on a full WordPress install.
csv-clean|A customer export has a duplicate, a broken email address and IDs that start with zero.|One clean row is ready, with its original ID. Two rows get a reason for review.|Source row|Outcome|Customer 001, Lee, Jo → Keep 001 intact; Exact repeat → Mark duplicate; Customer 002, bad email → Flag for correction|The clean list and exceptions can be handed to someone without losing the reason for each decision.
invoice-match|Four invoices don't line up neatly with three completed jobs.|One match is confirmed. Three exceptions show the office what to check.|Job or invoice|What the check found|Job J-01 → Matched invoice I-11; Job J-02 → No invoice found; Job J-03 → Two invoices found; Invoice I-14 → No known job|Stops the office chasing payment on a job that might never have been invoiced.
stock-reconcile|The shelves and stock spreadsheet disagree after a count.|One shortage and two records that need checking stand out.|Stock code|What the count found|0007 → Expected 8, counted 5: short 3; 0009 → No count recorded; 0010 → Counted but missing from the system|Makes adjustment decisions reviewable and keeps leading zeroes on stock codes.
spreadsheet-pivot|An owner has a list of transactions and wants totals by branch and job type.|The summary shows $144 across North and South.|Branch|Install / repair / total|North → $60 / $24 / $84; South → $0 / $60 / $60; Both branches → $144 total|Shows both where work came from and how the total was calculated.
pdf-text-table|Someone copied a supplier table out of a PDF. One line no longer makes sense.|Two rows become a usable table. The unreadable line stays in the review list.|Supplied line|Extracted result|0042 Fasteners → $12.40; Unreadable line 2 → Check the original; 0044 Seal → $7.90; Readable rows only → $20.30|Makes incomplete extraction visible. This starts with copied text, not PDF scanning.
kpi-summary|The owner wants to know how many decided quotes were won and how much invoiced money remains unpaid.|Two of three decided quotes were won. $80 of $200 invoiced remains unpaid.|Measure|What the report shows|Decided quotes accepted → 2 of 3 (66.7%); Money collected → $120 of $200 (60%); Still outstanding → $80|Shows the denominators behind the percentages and keeps undecided quotes out of the close rate.
`.trim().split('\n').map(line=>{
 const [id,problem,result,left,right,raw,why]=line.split('|');
 const rows=raw.split('; ').map(x=>x.split(' → '));
 return [id,{problem,result,left,right,rows,why}];
}));

const language=`
webhook-retries|One enquiry keeps creating two jobs|duplicate bookings repeated form submissions same notification twice double booked
quote-rescue|Customers already replied but still get reminders|quote accepted by text following up customer replies won quotes chasing reminders already accepted
lead-routing|Enquiries land but nobody knows who should reply|website leads shared mailbox assign new requests enquiry intake office inbox handoff
office-queue|I don’t know which email to deal with first|too many emails inbox overloaded admin follow-up overdue tasks priorities
crm-hygiene|My contact list has doubles and missing details|same email twice customer lists messy spreadsheet missing emails contacts excel CRM merge
form-check|My website says “sent” but I never get the enquiry|contact form not working missing email website form emails not arriving submissions not received inbox spam
web-audit|My website doesn’t fit on a phone|mobile layout broken difficult to use phone horizontal scroll website help speed audit
price-estimator|I need to show how a quote adds up|cost calculator trades price estimate labour materials fixed price quote
release-evidence|I’m not sure the new website is ready to go live|launch checklist test before launch site readiness quality assurance QA testing
mail-variants|I don’t know what to send after a quote|follow up quote nudge customer email reminder templates lost sales quote chasing
campaign-check|I can’t tell where people found my website|which link worked tracking social media attribution campaign links UTM
social-read|Which social posts are actually worth repeating?|social media reporting engagement reach shares saves LinkedIn Instagram compare content
presentation|I need a short update for the weekly meeting|slides team update presentation executive reporting PowerPoint status meeting
wordpress-enquiry|My WordPress form lets missing details through|WordPress enquiry form help validation contact form plugin email fields input
csv-clean|My customer spreadsheet is a mess|Excel CSV tidy duplicates duplicate rows data entry clean names leading zeros bad emails
invoice-match|Did we invoice every job we finished?|missing invoices invoicing unpaid jobs billing compare jobs match invoices reconciliation
stock-reconcile|What’s on the shelf doesn’t match the spreadsheet|stocktake inventory count compare lists SKU stock shortage warehouse
spreadsheet-pivot|I need totals by branch without adding them up by hand|spreadsheet Excel group sum totals report pivot sales by category amounts
pdf-text-table|I need a supplier table in a spreadsheet|PDF to Excel convert document copy tables text extraction supplier price list type into spreadsheet
kpi-summary|How many quotes did we win, and what’s still unpaid?|dashboard quote conversion acceptance overdue unpaid invoice money cash tracking KPI sales
`.trim().split('\n');
export const stories=Object.fromEntries(language.map(line=>{
 const [id,headline,search]=line.split('|');
 return [id,{...details[id],headline,search}];
}));

const stop=new Set('a an and are at by can could do does for from get have help how i in is it me my not of on or our some the this to we what when where which who why with would you your'.split(' '));
function words(s){
 return s.toLowerCase().normalize('NFKD').replace(/[’']/g,'').match(/[a-z0-9]+/g)?.filter(w=>!stop.has(w)).map(w=>w.length>4&&w.endsWith('s')?w.slice(0,-1):w)??[];
}
export function findStories(query){
 const q=[...new Set(words(query))]; if(!q.length)return [];
 return Object.entries(stories).map(([id,s])=>{
  const primary=new Set(words(s.headline+' '+s.search));
  const extra=new Set(words(s.problem+' '+s.result+' '+s.why));
  return {id,score:q.reduce((n,w)=>n+(primary.has(w)?3:extra.has(w)?1:0),0)};
 }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
}
