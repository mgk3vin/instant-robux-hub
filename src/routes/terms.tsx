import { createFileRoute } from "@tanstack/react-router";
import { LegalPage } from "@/components/legal-page";

export const Route = createFileRoute("/terms")({
  component: () => (
    <LegalPage title="Terms of Service">
      <p>Last updated: May 17, 2026</p>
      <p>
        These Terms of Service govern your access to and use of InstantBlox, including our website,
        account dashboard, order system, payment verification, support tools, and digital
        fulfillment services. By creating an account, placing an order, or using the service, you
        agree to these terms.
      </p>

      <h2>1. Service description</h2>
      <p>
        InstantBlox provides a digital order and fulfillment service for Roblox-related purchases.
        Fulfillment is performed manually or semi-manually through Roblox's official systems, such
        as gamepass-based delivery, after payment and order information have been verified.
      </p>
      <p>
        Delivery times shown on the website are estimates only. Orders may take longer because of
        manual review, payment verification, Roblox platform availability, incorrect customer
        information, security checks, or high order volume.
      </p>

      <h2>2. No Roblox affiliation</h2>
      <p>
        InstantBlox is an independent third-party service. We are not affiliated with, endorsed by,
        sponsored by, operated by, or officially connected with Roblox Corporation or any of its
        subsidiaries or affiliates. Roblox, Robux, and related marks belong to their respective
        owners.
      </p>

      <h2>3. Eligibility and accounts</h2>
      <p>
        You must be legally able to enter into a binding agreement in your location. If you are
        under the age of majority, you may use InstantBlox only with permission and supervision from
        a parent or legal guardian.
      </p>
      <p>
        You are responsible for keeping your account login secure and for all activity under your
        account. You agree to provide accurate information and to notify us if you believe your
        account has been accessed without authorization.
      </p>

      <h2>4. Customer responsibilities</h2>
      <ul>
        <li>Provide a correct Roblox username and any required order details.</li>
        <li>Provide valid payment information and accurate transaction references.</li>
        <li>Only submit API keys or access credentials that you are authorized to use.</li>
        <li>Ensure your Roblox experience, gamepass, or account settings allow fulfillment.</li>
        <li>Do not impersonate another person, submit fraudulent orders, or abuse support.</li>
      </ul>

      <h2>5. API keys and sensitive order data</h2>
      <p>
        Some order flows may require a Roblox API key or similar credential. You should only submit
        a key created specifically for the intended fulfillment purpose, with the minimum
        permissions required, and revoke or rotate the key when it is no longer needed.
      </p>
      <p>
        InstantBlox will use submitted keys only to verify and fulfill your order. You must not
        submit passwords, recovery codes, or credentials unrelated to the order flow.
      </p>

      <h2>6. Payments, verification, and cancellations</h2>
      <p>
        Orders may require payment proof, a transaction ID, or additional verification before
        fulfillment begins. We may delay, cancel, or refuse an order if payment cannot be verified,
        if the order appears fraudulent, if the submitted information is incomplete, or if
        fulfillment would violate platform rules or applicable law.
      </p>
      <p>
        Customers may cancel eligible orders from the dashboard before delivery or final processing.
        Once an order is delivered, completed, or otherwise no longer cancellable, the cancellation
        option may be unavailable.
      </p>

      <h2>7. Refunds and chargebacks</h2>
      <p>
        Because InstantBlox provides digital fulfillment, completed deliveries are generally final
        and non-refundable. Refund eligibility is described in our Refund Policy. Unauthorized
        chargebacks, payment disputes after completed delivery, or payment abuse may result in
        account restrictions, cancellation of pending orders, and refusal of future service.
      </p>

      <h2>8. Prohibited use</h2>
      <ul>
        <li>Using stolen payment methods, stolen accounts, or unauthorized credentials.</li>
        <li>
          Attempting to exploit bugs, bypass payment verification, or manipulate order status.
        </li>
        <li>Harassing staff, submitting false claims, or abusing support channels.</li>
        <li>Using InstantBlox for illegal activity or activity that violates Roblox rules.</li>
      </ul>

      <h2>9. Third-party platforms</h2>
      <p>
        Fulfillment depends on third-party platforms including Roblox, payment providers, hosting
        providers, and authentication or database services. We are not responsible for third-party
        outages, policy changes, account restrictions, delays, or technical issues outside our
        reasonable control.
      </p>

      <h2>10. Disclaimers</h2>
      <p>
        The service is provided on an "as is" and "as available" basis. We do not guarantee
        uninterrupted availability, exact delivery times, compatibility with every Roblox account or
        experience, or that third-party platforms will continue to allow the same fulfillment
        method.
      </p>

      <h2>11. Limitation of liability</h2>
      <p>
        To the maximum extent permitted by law, InstantBlox will not be liable for indirect,
        incidental, special, consequential, or punitive damages, including lost profits, account
        restrictions, platform downtime, or loss of data. Our total liability for a claim relating
        to an order will not exceed the amount paid for that order.
      </p>

      <h2>12. Changes to these terms</h2>
      <p>
        We may update these Terms from time to time. Updates become effective when posted on this
        page unless a later date is stated. Continued use of InstantBlox after changes are posted
        means you accept the updated Terms.
      </p>

      <h2>13. Contact</h2>
      <p>
        Questions about these Terms can be submitted through the Contact page or the support options
        available in your dashboard.
      </p>
    </LegalPage>
  ),
});
