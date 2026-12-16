import { icon } from './icons.mjs'

const guidance = [
  ['I’m unsure where to start', `<p>Keep a private timeline of dates, what you observed, what someone told you and what you’re still unsure about. Save the original syllabus, messages and feedback. Write down the outcome you want. Keep other people’s names and records out of public posts.</p>
  <p>UCF’s <a href="https://ombuds.ucf.edu/">Ombuds Office</a> helps members of the university community explore options informally. Speaking with Ombuds does not file a complaint. For undergraduates facing barriers to graduation, <a href="https://academicadvocacy.sswb.ucf.edu/what-we-do/">Academic Advocacy</a> can help explain policies and connect you with resources.</p>`],
  ['I have a question about a grade', `<p>Compare the feedback with the grading criteria and identify the part you need explained. If it’s appropriate to approach the instructor, try this wording.</p>
  <blockquote>Could we review how the rubric applied to my work? I’d like to understand the deduction and what I can do next.</blockquote>
  <p>UCF’s grade appeal process covers a posted final course grade, not a single assignment. Undergraduate and graduate procedures differ. Undergraduates must complete an eligibility step. Check <a href="https://undergrad.ucf.edu/appeals/">the appeals guide and Policy 4-412</a> promptly for grounds, deadlines and the next reviewer. Don’t wait for a reply from me.</p>`],
  ['I want to raise a concern or report misconduct', `<p>Use <a href="https://www.sswb.ucf.edu/student-complaints-and-appeals/">Student Complaints and Appeals</a> to identify the relevant UCF process. Check the office, submission method, deadline and review options. Keep your own copy and any receipt.</p>
  <p>For discrimination or bias, see <a href="https://www.sswb.ucf.edu/report/">UCF reporting options</a>. For sex discrimination, harassment or related misconduct, review <a href="https://letsbeclear.ucf.edu/reporting/university-investigation/">Title IX reporting choices</a>. Read each office’s privacy and reporting rules before sharing details.</p>`],
  ['I need accommodations or tutoring', `<p>Students seeking disability-related accommodations should start with <a href="https://access.ucf.edu/student-accessibility-services/start-here/">Student Accessibility Services</a>. Contacting an instructor or this site does not begin that process.</p>
  <p>Enrolled UCF students can check the <a href="https://sarc.sswb.ucf.edu/tutoring/">Student Academic Resource Center</a> for tutoring by course. Anyone can use my <a href="/academy/">free lessons</a> or <a href="/shelf/">math reading list</a>.</p>`],
  ['I want to improve something on campus', `<p>Describe the problem without identifying anyone, propose one change and explain who would benefit. <a href="https://studentgovernment.ucf.edu/">UCF Student Government</a> represents students. The <a href="https://osi.ucf.edu/faq/areas-of-interest/">Office of Student Involvement</a> lists ways for students to volunteer.</p>`],
]

export function openDoor() {
  return `<section class="welcome" aria-labelledby="listen">
    <img src="/assets/room-3.webp" alt="" fetchpriority="high">
    <div><p class="kicker">The Open Door</p>
    <h1 id="listen">I’m listening.</h1>
    <p>You don’t have to agree with me. You don’t have to know me. If you have something to say, I’m here to listen.</p>
    <div class="paths"><a href="#contact">Email Devon</a><a href="#join">Get involved</a></div>
    <a class="student-link" href="#students">Find student resources</a></div>
  </section>
  <div class="conversation">
    <section id="contact" tabindex="-1">
      <p class="kicker">Contact Devon</p><h2>What’s on your mind?</h2>
      <p>Questions, criticism, ideas and ordinary conversation are welcome. You can be blunt. You don’t owe me an explanation.</p>
      <div class="mail">
        <h3>General email only</h3>
        <p><strong>Anonymous messaging is closed.</strong> Email reveals your address and may include your name. Your mail provider and mine handle the message. Leave out sensitive reports, student IDs, medical information and other people’s details. Please don’t send attachments.</p>
        <p>Opening a draft sends nothing. You decide whether to send it in your email app. I can’t guarantee a reply.</p>
        <a href="mailto:hello@devonakins.com" class="email-link">hello@devonakins.com</a>
        <button type="button" id="copy">${icon('copy')} Copy address</button><span role="status"></span>
      </div>
      <details><summary>Privacy and your choices</summary>
        <p>This page has no submission form. Cloudflare processes connection information such as your IP address to deliver the site. Visiting does not send me a message. Email is not anonymous or legally privileged. For a privacy or deletion request about an email, contact me at the address above without repeating sensitive details.</p>
        <p>I don’t sell messages or use them for ads. I won’t automatically forward your message, publish it or send it to an AI service. I’ll ask separately before discussing a theme from your message publicly. I may need to comply with a lawful demand.</p>
      </details>
      <aside><strong>Need urgent help?</strong> This page isn’t monitored continuously and provides no emergency or clinical care. In the U.S., call <a href="https://www.911.gov/calling-911/">911</a> for immediate danger. For crisis support, call or text <a href="https://988lifeline.org/get-help/">988</a>.</aside>
    </section>
    <section id="students" tabindex="-1">
      <p class="kicker">Independent student advocacy</p><h2>Find the right next step</h2>
      <p>I’m Devon Akins, an independent community educator. I don’t represent UCF, investigate complaints or provide legal representation. This work is separate from Nona Neuropsychology. Contacting me does not notify UCF, file a report or extend a deadline.</p>
      <p>You choose what to pursue. These links take you directly to official university resources.</p>
      ${guidance.map(([q,a])=>`<details><summary>${q}</summary>${a}</details>`).join('')}
      <p class="reviewed">Official resources checked December 16, 2026. Check the current policy for your program before acting.</p>
    </section>
    <section id="join" tabindex="-1">
      <p class="kicker">Get involved</p><h2>What could we do together?</h2>
      <p>Bring a math question, share a science demonstration, offer to tutor or mentor, or tell me where a lesson is hard to use. You can also suggest a local service project or a public discussion.</p>
      <p>Try the <a href="/academy/">Academy</a>, explore <a href="/research/">my research</a> or review an <a href="/workshop/">open-source project</a>. If you’d like to collaborate, <a href="#contact">get in touch</a> with a short idea. A sentence is enough.</p>
    </section>
    <section class="share" aria-label="Share The Open Door">
      <img src="/assets/open-door.svg" width="148" height="148" alt="QR code for devonakins.com/open-door/">
      <div><h2>Share The Open Door</h2><p>devonakins.com/open-door/</p><a href="/assets/open-door.pdf">Print the invitation (PDF)</a> · <a href="/assets/open-door.svg" download>Save QR code (SVG)</a></div>
    </section>
  </div>`
}
