// About us: the DNA that runs down the page, the changing background colours, the 3D "Our fields" pictures,
// the Summer School editions and the event cards. The behaviour is in about/about.js (from the approved design).
import { useLayoutEffect } from 'react';
import Photo from '../components/Photo.jsx';
import { urlOf } from '../lib/places.js';
import { createScope } from '../lib/scope.js';
import { startAbout } from '../about/about.js';

export default function About() {
  // useLayoutEffect: its cleanup runs before React removes the page, so no animation frame can reach a removed element
  useLayoutEffect(() => {
    const s = createScope();
    startAbout(s);
    return () => s.stop();
  }, []);

  return (
    <main data-view="about" className="about" id="about-page">
      <canvas className="floats stars" id="stars" aria-hidden="true"></canvas>
      <canvas id="strand" aria-hidden="true"></canvas>

      <section className="a-open" data-mood="#1a0826">
        <Photo name="general-assembly-group" w={1600} sizes="100vw" className="a-photo" id="a-photo" loading="lazy" decoding="async" alt="Members of EMBS INSAT around the chapter banner after the general assembly" width={1937} height={1105} />
        <div className="a-title">
          <h1 tabIndex={-1}>We are EMBS INSAT</h1>
          <p>The Engineering in Medicine and Biology Society chapter of the IEEE INSAT Student Branch: students linking what we learn in class to the technologies shaping healthcare.</p>
        </div>
      </section>

      {/* OUR STORY: texts from the website copy, version 2. A .moment lights up when the light of the DNA reaches it. */}
      <section className="a-origin" data-mood="#1f0b33">
        <b>2017</b>
        <div><h2>A chapter takes shape</h2><p>EMBS INSAT was founded at INSAT by students from biological and chemical engineering, instrumentation and industrial computer science. They shared a desire to connect their studies with the technologies transforming medicine and biology—and to create a space where disciplines could meet, ideas could be tested and students could learn from one another.</p></div>
      </section>

      <section className="a-aims" data-mood="#34104f">
        <div><h2>Our mission</h2><p>To bring engineering, medicine and biology together at INSAT, through workshops, certified trainings, company visits and events that take students beyond the classroom.</p></div>
        <div><h2>Our vision</h2><p>A generation of engineers who connect science and life science, and create healthcare technology for the benefit of all humanity.</p></div>
      </section>

      {/* OUR FIELDS: what each one is about */}
      <section className="a-fields" data-mood="#48175f">
        <h2>Our fields</h2>
        {/* Each cell opens under the cursor, or with a tap. */}
        <ul id="fields">
          <li className="field moment">
            <div className="pod"><svg className="art" viewBox="0 0 120 120" aria-hidden="true"><g className="sway"><path className="l" d="M22 78c-6-22 14-34 24-20s-4 30 10 34 24-14 14-26-22-8-20-22 20-20 30-8 0 24 12 28" /><path className="flow" d="M22 78c-6-22 14-34 24-20s-4 30 10 34 24-14 14-26-22-8-20-22 20-20 30-8 0 24 12 28" /><circle className="b" style={{'--d': '0.00s'}} cx="22" cy="78" r="5" /><circle className="b w" style={{'--d': '0.35s'}} cx="33" cy="53" r="5" /><circle className="b" style={{'--d': '0.70s'}} cx="48" cy="64" r="5" /><circle className="b w" style={{'--d': '1.05s'}} cx="56" cy="92" r="5" /><circle className="b" style={{'--d': '1.40s'}} cx="72" cy="80" r="5" /><circle className="b w" style={{'--d': '1.75s'}} cx="62" cy="59" r="5" /><circle className="b" style={{'--d': '2.10s'}} cx="50" cy="44" r="5" /><circle className="b w" style={{'--d': '2.45s'}} cx="66" cy="27" r="5" /><circle className="b" style={{'--d': '2.80s'}} cx="82" cy="38" r="5" /><circle className="b w" style={{'--d': '3.15s'}} cx="92" cy="64" r="5" /></g></svg><p id="field-1">Reading the data of life, from DNA and proteins to medical images. Programming and AI help us find patterns the eye would miss.</p></div>
            <h3><button type="button" aria-expanded="false" aria-controls="field-1">Bioinformatics and AI</button></h3>
          </li>
          <li className="field moment">
            <div className="pod"><svg className="art" viewBox="0 0 120 120" aria-hidden="true"><path className="l" d="M40 104V86l-8-14V60q0-5 5-5h42q5 0 5 5v14l-8 12v18z" /><circle className="b" cx="58" cy="76" r="6" /><g className="fing" style={{'--d': '0.00s', transformOrigin: '40px 55px'}}><path className="l" d="M40 53V37" /><circle className="b w" cx="40" cy="55" r="3.6" /><g className="tip" style={{'--d': '0.00s', transformOrigin: '40px 36px'}}><path className="l" d="M40 36V24" /><circle className="b w" cx="40" cy="36" r="3.6" /><circle className="b" cx="40" cy="24" r="4" /></g></g><g className="fing" style={{'--d': '0.18s', transformOrigin: '52px 55px'}}><path className="l" d="M52 53V37" /><circle className="b w" cx="52" cy="55" r="3.6" /><g className="tip" style={{'--d': '0.18s', transformOrigin: '52px 36px'}}><path className="l" d="M52 36V17" /><circle className="b w" cx="52" cy="36" r="3.6" /><circle className="b" cx="52" cy="17" r="4" /></g></g><g className="fing" style={{'--d': '0.36s', transformOrigin: '64px 55px'}}><path className="l" d="M64 53V37" /><circle className="b w" cx="64" cy="55" r="3.6" /><g className="tip" style={{'--d': '0.36s', transformOrigin: '64px 36px'}}><path className="l" d="M64 36V17" /><circle className="b w" cx="64" cy="36" r="3.6" /><circle className="b" cx="64" cy="17" r="4" /></g></g><g className="fing" style={{'--d': '0.54s', transformOrigin: '76px 55px'}}><path className="l" d="M76 53V37" /><circle className="b w" cx="76" cy="55" r="3.6" /><g className="tip" style={{'--d': '0.54s', transformOrigin: '76px 36px'}}><path className="l" d="M76 36V23" /><circle className="b w" cx="76" cy="36" r="3.6" /><circle className="b" cx="76" cy="23" r="4" /></g></g><g className="fing thumb" style={{transformOrigin: '32px 68px'}}><path className="l" d="M32 68 20 56l-1-13" /><circle className="b w" cx="20" cy="56" r="3.6" /><circle className="b" cx="19" cy="42" r="4" /></g></svg><p id="field-2">Devices, sensors and robots that help people heal, move and stay independent. This is where electronics and code meet patient care.</p></div>
            <h3><button type="button" aria-expanded="false" aria-controls="field-2">Robotics and health tech</button></h3>
          </li>
          <li className="field moment">
            <div className="pod"><svg className="art" viewBox="0 0 120 120" aria-hidden="true"><clipPath id="fl"><path d="M50 20v26L27 89q-6 13 8 13h50q14 0 8-13L70 46V20z" /></clipPath><g clipPath="url(#fl)"><path className="liquid" d="M-40 74q15-7 30 0t30 0 30 0 30 0 30 0 30 0 30 0V110H-40z" /><circle className="bub" style={{'--d': '0s'}} cx="48" cy="98" r="3" /><circle className="bub" style={{'--d': '0.9s'}} cx="62" cy="98" r="4.5" /><circle className="bub" style={{'--d': '1.7s'}} cx="74" cy="98" r="2.6" /><circle className="bub" style={{'--d': '2.3s'}} cx="56" cy="98" r="2.2" /></g><path className="l" d="M50 20v26L27 89q-6 13 8 13h50q14 0 8-13L70 46V20M45 20h30" /></svg><p id="field-3">How a molecule becomes a medicine or a skincare product: the idea, the lab tests, the safety checks and the way to the market.</p></div>
            <h3><button type="button" aria-expanded="false" aria-controls="field-3">Pharma and cosmetics</button></h3>
          </li>
          <li className="field moment">
            <div className="pod"><svg className="art" viewBox="0 0 120 120" aria-hidden="true"><path className="l" d="M58 28c-7-9-22-6-23 5-11 1-16 13-9 21-8 8-3 22 8 23 2 12 18 15 24 6zM62 28c7-9 22-6 23 5 11 1 16 13 9 21 8 8 3 22-8 23-2 12-18 15-24 6z" /><path className="l thin" d="M35 34q8 1 9 9M26 54q10-3 17 4M34 77q2-9 11-10M58 48q-7 0-9 7M85 34q-8 1-9 9M94 54q-10-3-17 4M86 77q-2-9-11-10M62 62q7 0 9 7" /><path className="flow" d="M26 54q10-3 17 4t15-10M94 54q-10-3-17 4t-15 4" /><circle className="b tw" style={{'--d': '0.0s'}} cx="44" cy="43" r="3.6" /><circle className="b tw w" style={{'--d': '0.5s'}} cx="45" cy="67" r="3.6" /><circle className="b tw" style={{'--d': '1.0s'}} cx="49" cy="55" r="3.6" /><circle className="b tw w" style={{'--d': '1.5s'}} cx="76" cy="43" r="3.6" /><circle className="b tw" style={{'--d': '2.0s'}} cx="75" cy="67" r="3.6" /><circle className="b tw w" style={{'--d': '2.5s'}} cx="71" cy="69" r="3.6" /></svg><p id="field-4">Caring for the mind as much as the body. We talk openly about emotions, stress and well-being, because students need it too.</p></div>
            <h3><button type="button" aria-expanded="false" aria-controls="field-4">Mental health</button></h3>
          </li>
          <li className="field moment">
            <div className="pod"><svg className="art" viewBox="0 0 120 120" aria-hidden="true"><g className="leaf"><path className="l" d="M60 106C62 84 60 70 60 62" /><path className="l fill" d="M60 84C30 80 24 50 34 18c26 10 42 36 26 66z" /><path className="l thin" d="M60 84C56 62 48 42 40 30M52 58l-15-3M56 70l-18 0M47 45l1-13" /><path className="l fill" d="M61 92c4-20 20-28 38-26-2 18-16 30-38 26z" /><path className="l thin" d="M61 92q14-14 28-20" /><path className="flow" d="M60 106C60 78 52 46 40 30" /></g></svg><p id="field-5">The rules that make a laboratory or a factory reliable, safe and greener. We learn them through standards such as ISO 9001, ISO/IEC 17025 and ISO 14001.</p></div>
            <h3><button type="button" aria-expanded="false" aria-controls="field-5">Quality and environment</button></h3>
          </li>
        </ul>
      </section>

      <section className="a-story" data-mood="#221150">
        <h2>The events that shaped our journey</h2>
        {/* These three photos come from other events, because we have none of these editions. Replace them when some are found. */}
        <article className="edition moment">
          <div className="ph"><Photo name="stand-in-mentoring" alt="" loading="lazy" decoding="async" /></div>
          <div><span className="year">2018</span><h3>BIIOT <small>1st edition</small></h3><p>The first BIIOT brought biology, medicine and the Internet of Things together in a challenge format. With speakers and student teams, it opened a space to explore how connected technologies could respond to questions in health and the life sciences.</p></div>
        </article>
        <article className="edition moment">
          <div className="ph"><Photo name="stand-in-talk" alt="" loading="lazy" decoding="async" /></div>
          <div><span className="year">2019</span><h3>Health Tech <small>1st edition</small></h3><p>The first Health Tech brought digital-health projects and talks to the INSAT community. The event also included a food stand that raised funds for children in hospital, connecting innovation with community action.</p></div>
        </article>
        <article className="edition moment">
          <div className="ph"><Photo name="stand-in-teamwork" alt="" loading="lazy" decoding="async" /></div>
          <div><span className="year">2019</span><h3>BIOIT <small>1st edition</small></h3><p>Organised in collaboration with the INSAT CS chapter, the first BIOIT was a 24-hour hackathon focused on IT solutions to challenges in biology and medicine. It strengthened the chapter’s commitment to interdisciplinary problem-solving.</p></div>
        </article>
      </section>

      <section className="a-full moment" id="awards" data-mood="#7446a6">
        <div className="shot"><Photo name="regional-award-2020-team" alt="Six chapter members, one holding a plaque" loading="lazy" decoding="async" /></div>
        <h2>A regional distinction</h2>
        <div className="cap"><span className="year">2020</span><p>The chapter received the IEEE EMBS Outstanding Regional Student Chapter Award for the Middle East and Africa. The recognition marked an important milestone in EMBS INSAT’s journey and reflected the energy and commitment of the students building its community and activities.</p></div>
      </section>

      <section className="a-summer moment" data-mood="#3f1358">
        <div className="say">
          <div><span className="year">2019–2026</span><h2>Summer School</h2><p className="sub">A yearly meeting point</p></div>
          <p>Summer School became one of the chapter’s recurring ways to open the academic year. Its editions evolved across themes and disciplines, from Summer School 2.0 in 2019 to 9.0 in 2026: bioinformatics, mental health, biomedical engineering, biocosmetics, pharmacology, robotics in health, AI and industry.</p>
        </div>
        <ul className="track" id="editions" tabIndex={0} aria-label="Summer School editions">
            <li><div className="ph"><Photo name="summer-school-9-2026-participant" alt="A participant listening at Summer School 9.0" loading="lazy" decoding="async" /><div className="on-photo"><b>9.0</b><span>2026</span><p>Bioinformatics, AI and industry</p></div></div><div className="ph"><Photo name="summer-school-9-2026-ai-workshop" alt="The AI and industry workshop" loading="lazy" decoding="async" /></div><div className="ph"><Photo name="stand-in-audience-listening" alt="Participants following a session" loading="lazy" decoding="async" /></div></li>
            <li><div className="ph"><Photo name="summer-school-8-2025-group-dna-model" alt="Participants behind the EMBS INSAT banner, with a handmade DNA model" loading="lazy" decoding="async" /><div className="on-photo"><b>8.0</b><span>2025</span><p>Cosmetics from plant oils, robotics in health</p></div></div><div className="ph"><Photo name="summer-school-8-2025-product-test" alt="Two participants testing a product at a workshop" loading="lazy" decoding="async" /></div><div className="ph"><Photo name="summer-school-8-2025-trainer" alt="The trainer of the cosmetics workshop" loading="lazy" decoding="async" /></div></li>
            <li className="two"><div className="ph"><Photo name="summer-school-7-2024-mental-health" alt="Speakers and participants sitting in a circle for the mental health session" loading="lazy" decoding="async" /><div className="on-photo"><b>7.0</b><span>2024</span><p>Pharmacology, mental health</p></div></div><div className="ph"><Photo name="summer-school-7-2024-pharmacology" alt="The pharmacology session" loading="lazy" decoding="async" /></div></li>
            <li className="one"><div className="ph"><Photo name="summer-school-6-2023-certificates" alt="Participants holding their certificates" loading="lazy" decoding="async" /><div className="on-photo"><b>6.0</b><span>2023</span><p>Energy and water</p></div></div></li>
            <li><div className="ph"><Photo name="summer-school-5-2022-lecture" alt="Participants listening in a lecture room" loading="lazy" decoding="async" /><div className="on-photo"><b>5.0</b><span>2022</span><p>Biomedical engineering, biocosmetics</p></div></div><div className="ph"><Photo name="summer-school-5-2022-trainer" alt="The trainer of the biocosmetics workshop" loading="lazy" decoding="async" /></div><div className="ph"><Photo name="summer-school-5-2022-quiz" alt="Participants in the biocosmetics workshop" loading="lazy" decoding="async" /></div></li>
        </ul>
        <div className="steer">
          <div id="edition-links"></div>
          <div><button type="button" id="edition-prev" aria-label="Newer edition">←</button><button type="button" id="edition-next" aria-label="Older edition">→</button></div>
        </div>
      </section>

      {/* An event with several editions: one photo and one text for each, in the same order. about/about.js adds a button for each data-edition. */}
      <section className="a-big right moment" data-mood="#26124f" data-editions>
        <div className="ph">
          <Photo name="human-library-1-2023-speakers" className="now" alt="Three speakers in front of the Human Library banner" loading="lazy" decoding="async" />
          <Photo name="human-library-2-2024" alt="Alumni and students together at the end of Human Library 2.0" loading="lazy" decoding="async" />
        </div>
        <div className="versions">
          <div className="now" data-edition="1.0"><span className="year">2023</span><h2>Human Library <small>1st edition</small></h2><p>For IEEE Day, EMBS INSAT held its first Human Library: instead of borrowing books, students met alumni who shared their personal and professional journeys. The conversations offered an open space for questions, advice and perspectives on life after INSAT.</p></div>
          <div data-edition="2.0"><span className="year">2024</span><h2>Human Library <small>2nd edition: Beyond the Time Capsule</small></h2><p>For the second edition, INSAT alumni from different fields came back to share their career journeys and personal stories. They talked about internships, first jobs, further studies and professional life over two sessions, each ending with questions from the students.</p></div>
        </div>
      </section>

      <section className="a-recent moment" data-mood="#1d0b33">
        <h2>Since 2024</h2>
        <ul id="recent">
          <li><button type="button" aria-haspopup="dialog"><span className="ph"><Photo name="wib-2024-cheque" w={600} alt="The winning team holding the first place cheque" loading="lazy" decoding="async" /></span><span className="year">2024</span><b>WIB, Wellness Innovation Bootcamp</b><i>Read more</i></button><p hidden>Co-organised with Enactus INSAT, the Wellness Innovation Bootcamp was an intensive healthtech hackathon. Participants from different backgrounds developed technology concepts addressing healthcare challenges, from chronic-disease management to mental-health support.</p></li>
          {/* HistoBio: photo from another event, we only have its poster */}
          <li><button type="button" aria-haspopup="dialog"><span className="ph"><Photo name="stand-in-audience-listening" w={600} alt="" loading="lazy" decoding="async" /></span><span className="year">2025</span><b>HistoBio</b><i>Read more</i></button><p hidden>HistoBio explored the history of biology and its advances through an academic conference and certified learning sessions. The programme connected molecular biology, bioinformatics and artificial intelligence applied to biology.</p></li>
          <li><button type="button" aria-haspopup="dialog"><span className="ph"><Photo name="ctrl-cure-2025" w={600} alt="The bootcamp audience in a lecture hall" loading="lazy" decoding="async" /></span><span className="year">2025</span><b>CTRL + CURE Bootcamp</b><i>Read more</i></button><p hidden>Co-organised with EMBS ISI, CTRL + CURE brought participants together for a three-day programme combining workshops, a craft fair and networking. Teams could put their skills to the test through either a hackathon or a CTF competition.</p></li>
          <li><button type="button" aria-haspopup="dialog"><span className="ph"><Photo name="drugit-summit-2025" w={600} alt="The auditorium during the summit" loading="lazy" decoding="async" /></span><span className="year">2025</span><b>DrugIT Summit</b><i>Read more</i></button><p hidden>In collaboration with DrugIT and Genisus Lab at INSAT, the summit introduced participants to deeptech products for pharmaceutical drug development. Live demonstrations of the Foenix platform and Mythik software offered a practical look at technology in the drug-development process.</p></li>
          <li><button type="button" aria-haspopup="dialog"><span className="ph"><Photo name="breathe-out-2025" w={600} alt="Students talking around a stand" loading="lazy" decoding="async" style={{objectPosition: '50% 62%'}} /></span><span className="year">2025</span><b>Breathe Out</b><i>Read more</i></button><p hidden>Organised with the Clinical High Risk Program (CHiRP), Breathe Out placed emotional well-being and personal development at the centre of the conversation. The event created a space to learn, reflect and engage with topics related to mental health.</p></li>
          <li><button type="button" aria-haspopup="dialog"><span className="ph"><Photo name="timeless-exchange-2026-table" w={600} alt="Students and alumni talking around a table" loading="lazy" decoding="async" /></span><span className="year">2026</span><b>Timeless Exchange</b><i>Read more</i></button><p hidden>Building on the spirit of the Human Library, Timeless Exchange created a networking space connecting INSAT students and alumni. Participants could ask questions, share concerns about the future and seek guidance on academic choices and career paths.</p></li>
        </ul>
        <p className="row"><a className="btn ghost" href={urlOf('events')}>See all our events</a></p>
        <dialog id="story-card" aria-labelledby="story-title"><button type="button" aria-label="Close" id="story-close">×</button><img alt="" /><div><span className="year"></span><h3 id="story-title"></h3><p></p></div></dialog>
      </section>

      <section className="a-full moment" id="tsyp13" data-mood="#7446a6">
        <div className="shot"><Photo name="tsyp13-2025-trophy" alt="Five students holding the first place trophy together" loading="lazy" decoding="async" /></div>
        <h2>1st place at TSYP 13 <small>WIE × EMBS × CIS Challenge</small></h2>
        <div className="cap"><span className="year">2025</span><p>Our team won the WIE × EMBS × CIS Challenge at the 13th IEEE Tunisian Student and Young Professional Congress in Hammamet. It’s a first place we’re proud to add to our story.</p></div>
      </section>

      <section className="a-belong" data-mood="#2c0f45">
        <h2>Part of something bigger</h2>
        {/* Each logo opens the website of its organization. */}
        <ul>
          <li><a href="https://www.ieee.org/" target="_blank" rel="noopener"><img src="/logos/about-logo-ieee.png" alt="IEEE" width={520} height={496} loading="lazy" decoding="async" /></a><p>IEEE is the world’s largest technical professional organization dedicated to advancing technology for the benefit of humanity. Through its 500,000 members in over 160 countries, its highly cited publications, conferences, technology standards and educational activities, IEEE is the trusted “voice” for engineering, computing and technology information around the globe.</p></li>
          <li><a href="https://insat.ieee.tn/#/" target="_blank" rel="noopener"><img src="/logos/about-logo-insat-branch.png" alt="INSAT IEEE Student Branch" width={790} height={215} loading="lazy" decoding="async" /></a><p>The IEEE community at INSAT and the home of our chapter. It brings together students who love technology and want to build with it. As part of the IEEE Tunisia Section and Region 8, it connects us to a network across Europe, Africa and the Middle East, where we share knowledge and turn ideas into real projects.</p></li>
          <li><a href="https://www.embs.org/" target="_blank" rel="noopener"><img src="/logos/about-logo-embs.png" alt="IEEE EMBS" width={520} height={222} loading="lazy" decoding="async" /></a><p>The IEEE Engineering in Medicine and Biology Society (EMBS) is the world’s largest international society of biomedical engineers, with members in some 97 countries. EMBS gives its members access to the people, practices, information, ideas and opinions shaping one of the fastest growing fields in science.</p></li>
          <li><a href="https://www.embs.org/chapter/tunisia-section/" target="_blank" rel="noopener"><img src="/logos/about-logo-embs.png" alt="IEEE EMBS" width={520} height={222} loading="lazy" decoding="async" /><b>Tunisia Section</b></a><p>The IEEE Tunisia EMB Chapter was established in January 2009 to encourage researchers to cooperate, increase contributions to the field, help solve complex real-life problems, support students in competitions and bring the latest advanced research to Tunisia, through seminars, lectures, schools, conferences and other events.</p></li>
        </ul>
      </section>

      <section className="a-ahead moment" data-mood="#1a0826">
        <h2>Our story is still being written</h2>
        <p>With each new edition, collaboration and encounter, EMBS INSAT continues to bring engineering closer to medicine and biology—and to give students more ways to turn curiosity into meaningful action.</p>
      </section>

      <section className="a-join" data-mood="#0d0a1c">
        <i className="axis" id="axis" aria-hidden="true"></i>
        <h2>The next step is yours</h2>
        <p>Bring your curiosity. We’ll build the rest together.</p>
        <p className="row"><a className="btn" href={urlOf('contact-us')}>Reach out to us</a></p>
      </section>
    </main>
  );
}
