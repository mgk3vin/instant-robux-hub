import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";

export const Route = createFileRoute("/privacy")({
  component: () => (
    <LegalPage title="Privacy Policy">
      <p>Last updated: May 17, 2026</p>
      <p>
        This Privacy Policy explains how InstantBlox collects, uses, stores, and shares personal
        information when you use our website, account dashboard, order system, payment verification,
        support features, and digital fulfillment services.
      </p>

      <h2>1. Information we collect</h2>
      <ul>
        <li>Account information such as your email address, user ID, and authentication data.</li>
        <li>
          Order information such as package selection, order status, Roblox username, Roblox user
          ID, profile details, gamepass or experience links, notes, and fulfillment history.
        </li>
        <li>
          Sensitive order information you choose to submit, including Roblox API keys or similar
          credentials required for a specific fulfillment flow.
        </li>
        <li>
          Payment verification information such as payment method, transaction references, uploaded
          payment proof, timestamps, and related support messages.
        </li>
        <li>
          Technical and security information such as device type, browser data, IP address, session
          events, error logs, and fraud-prevention signals.
        </li>
      </ul>

      <h2>2. How we use information</h2>
      <ul>
        <li>Create and secure your account.</li>
        <li>Process, verify, fulfill, cancel, and support your orders.</li>
        <li>Confirm payment status and investigate fraud, abuse, or chargebacks.</li>
        <li>Communicate with you about orders, support requests, policy changes, and security.</li>
        <li>Maintain service reliability, troubleshoot errors, and improve the user experience.</li>
        <li>Comply with legal, tax, accounting, dispute, and platform-safety obligations.</li>
      </ul>

      <h2>3. API keys and sensitive credentials</h2>
      <p>
        If an order requires a Roblox API key or similar credential, we use it only for the purpose
        of verifying and fulfilling that order. Access is limited to authorized operational views
        and support workflows. You should create keys with the minimum permissions required and
        revoke or rotate them when the order no longer requires access.
      </p>
      <p>
        Do not submit Roblox passwords, recovery codes, personal payment passwords, or credentials
        unrelated to the order. We may delete or reject information that is unnecessary or unsafe to
        process.
      </p>

      <h2>4. Cookies and local storage</h2>
      <p>
        We use essential cookies and local storage for authentication, session management, security,
        preferences, and core website functionality. We do not use these technologies to sell your
        personal information.
      </p>

      <h2>5. Legal basis for processing</h2>
      <p>
        Where required by law, we process personal information because it is necessary to provide
        the service you requested, because we have a legitimate interest in security and service
        operation, because we must comply with legal obligations, or because you have provided
        consent for a specific action.
      </p>

      <h2>6. Sharing information</h2>
      <p>
        We may share information with trusted service providers that help us operate InstantBlox,
        including hosting, database, authentication, storage, payment, security, analytics, and
        support providers. These providers may process information only as needed to deliver their
        services to us.
      </p>
      <p>
        We may also share information if required by law, to enforce our terms, to prevent fraud or
        abuse, to protect users and staff, or as part of a business transfer such as a merger,
        acquisition, or sale of assets. We do not sell personal information.
      </p>

      <h2>7. Data retention</h2>
      <p>
        We keep personal information only for as long as reasonably necessary for order fulfillment,
        account management, support, fraud prevention, dispute handling, tax or accounting
        obligations, legal compliance, and security. Sensitive order information such as API keys
        and payment proofs should be retained only for as long as needed for verification,
        fulfillment, support, and dispute protection.
      </p>

      <h2>8. Your privacy rights</h2>
      <p>
        Depending on your location, you may have the right to request access to your personal data,
        correction of inaccurate data, deletion of data, restriction or objection to processing,
        data portability, or withdrawal of consent. Some requests may be limited where we must keep
        records for legal, fraud-prevention, payment, or dispute reasons.
      </p>
      <p>
        If you are located in the European Economic Area, the United Kingdom, Switzerland, or
        another region with similar privacy laws, you may also have the right to lodge a complaint
        with your local data protection authority.
      </p>

      <h2>9. International processing</h2>
      <p>
        InstantBlox and its service providers may process and store information in countries other
        than your own. Where required, we rely on appropriate safeguards for international
        transfers.
      </p>

      <h2>10. Security</h2>
      <p>
        We use technical and organizational safeguards intended to protect personal information,
        such as access controls, authentication controls, operational restrictions, and row-level
        security where configured. No online service can guarantee perfect security, so you should
        protect your account credentials and notify us if you suspect unauthorized access.
      </p>

      <h2>11. Minors</h2>
      <p>
        InstantBlox is not intended for children to use without permission and supervision from a
        parent or legal guardian. If you believe a minor has provided personal information without
        appropriate permission, contact us so we can review the account or order.
      </p>

      <h2>12. Third-party platforms</h2>
      <p>
        Orders may involve third-party platforms such as Roblox and payment providers. Their own
        privacy policies and account rules apply when you use their services. We are not responsible
        for how third parties process information outside InstantBlox.
      </p>

      <h2>13. Changes to this policy</h2>
      <p>
        We may update this Privacy Policy from time to time. Updates become effective when posted on
        this page unless a later date is stated. Continued use of InstantBlox after changes are
        posted means you acknowledge the updated policy.
      </p>

      <h2>14. Contact</h2>
      <p>
        Privacy questions, deletion requests, or data access requests can be submitted through the
        Contact page or the support options available in your dashboard.
      </p>
    </LegalPage>
  ),
});
