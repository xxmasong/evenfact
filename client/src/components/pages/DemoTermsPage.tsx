import { Link } from 'react-router-dom';
import styled from 'styled-components';
import PageTemplate from '@/components/templates/PageTemplate';
import { themedPalette } from '@/styles/themes';

export default function DemoTermsPage() {
  return (
    <PageTemplate>
      <Wrap>
        <Link to="/demo">Back to the demo</Link>
        <h1>Evenfact Demo Terms of Use</h1>
        <p><small>Last updated: December 27, 2026</small></p>
        <p>These Demo Terms of Use (&quot;Terms&quot;) govern your access to and use of the public demonstration environment of Evenfact (the &quot;Demo&quot;), operated by Xen IT Systems (&quot;we&quot;, &quot;us&quot;). By opening the Demo you agree to these Terms. If you do not agree, do not use the Demo.</p>
        <ol>
          <li><b>Purpose.</b> The Demo exists only so you can evaluate Evenfact. It is not a production service, and nothing in it creates any account, subscription or other relationship between you and us.</li>
          <li><b>Shared account and data.</b> The Demo uses a shared account. The news stories are real public reporting from the outlets shown and belong to their publishers. The account&apos;s saved stories, follows and votes are fictional sample data, and any resemblance of that sample data to real persons, businesses or events is coincidental. Other visitors use the same account at the same time and can view, change or delete anything in it.</li>
          <li><b>Your content.</b> Do not enter personal data, financial details, passwords, confidential information or anything you would not want to be public. Anything you enter may be seen by other visitors and is permanently deleted at the nightly reset. You grant us no rights in it beyond what is needed to display it in the Demo until that reset.</li>
          <li><b>Nightly reset and maintenance.</b> The Demo is reset every day at 12:00 AM (UTC+8). During the reset, which normally takes about five minutes, the Demo is read-only and actions are disabled.</li>
          <li><b>Acceptable use.</b> You must not: (a) attempt to gain unauthorized access to any system or data; (b) probe, scan, load-test or disrupt the Demo; (c) upload malicious code or unlawful, abusive or infringing material; (d) use the Demo to send spam or contact third parties; or (e) use automated means to access the Demo except as we permit. We may block access for any breach.</li>
          <li><b>Disabled features.</b> In the Demo, sending email, contacting other people, submitting forms to third parties, processing payments and similar actions are disabled or simulated. Nothing you do in the Demo has effect outside it.</li>
          <li><b>No advice.</b> Content in the Demo is illustrative only and is not financial, legal, career or other professional advice.</li>
          <li><b>No warranty.</b> The Demo is provided &quot;as is&quot; and &quot;as available&quot;, without warranties of any kind, express or implied, including fitness for a particular purpose, accuracy and availability. We may change, suspend or remove the Demo at any time without notice.</li>
          <li><b>Limitation of liability.</b> To the fullest extent permitted by law, we are not liable for any indirect, incidental, special or consequential damages, or for any loss of data, arising from your use of the Demo. Our total liability for any claim relating to the Demo is limited to zero, as the Demo is provided free of charge.</li>
          <li><b>Privacy.</b> We record basic technical information (such as IP address, browser type and time of access) to keep the Demo secure and working. We do not sell this information.</li>
          <li><b>Changes.</b> We may update these Terms at any time. The version shown at /demo/terms applies each time you open the Demo.</li>
          <li><b>Governing law.</b> These terms are governed by the laws applicable where Xen IT Systems is established, without regard to conflict-of-law rules. Disputes go to the competent courts of that place.</li>
          <li><b>Contact.</b> Questions about these Terms: <a href="mailto:masongxeno@gmail.com">masongxeno@gmail.com</a>.</li>
        </ol>
        <Link to="/demo">Back to the demo</Link> · <a href="/privacy">Privacy Policy</a>
      </Wrap>
    </PageTemplate>
  );
}

const Wrap = styled.main`
  width: min(100% - 32px, 680px); margin: 24px auto 64px; color: ${themedPalette.ink}; line-height: 1.6;
  h1 { margin: 8px 0; font-size: 30px; line-height: 1.2; }
  ol { padding-left: 24px; }
  li + li { margin-top: 12px; }
  a { color: ${themedPalette.cite}; font-weight: 700; text-decoration: none; }
  > a { display: inline-flex; align-items: center; min-height: 44px; }
`;
