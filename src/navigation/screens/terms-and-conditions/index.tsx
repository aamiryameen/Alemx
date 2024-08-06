import React from 'react';
import { ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import ScreenHeader from 'components/screen-header';
import TextPrimary from 'components/typography/text-primary';


function TermsAndConditionsScreen() {
  return (
    <SafeAreaView className='flex-1' edges={['bottom']}>
      <ScreenHeader
        title='Terms & Conditions'
      />
      <ScrollView
        className='flex-1 px-5'
        bounces={false}
        showsVerticalScrollIndicator={false}
      >
        <TextPrimary className='text-txt-lm-tertiary'>
            Privacy Policy
            {'\n'} {'\n'}
            Effective Date: July 16, 2024
            {'\n'} {'\n'}
            1. Introduction
            Welcome to AlemX! We highly value your privacy and are committed to protecting your personal data. This Privacy Policy explains what data we collect, how we use, disclose, and safeguard it. By using our service, you agree to the terms outlined in this policy. If you do not agree with these terms, please discontinue using our platform.
            {'\n'} {'\n'}
            2. Information We Collect
            2.1 Personal Information
            When you register on our platform or use our services, we may collect the following personal data:
            {'\n'} {'\n'}
            Name: Your first and last name are collected to personalize your experience and verify your identity.
            Email address: We use your email address to send you important notifications, updates, and information related to your account and our services.
            Date of birth: Collecting your date of birth helps us ensure compliance with legal age requirements and personalize your experience.
            Payment information: We collect payment details to process transactions securely.
            Social media profile information: If you link your social media profiles, we may collect certain information to enhance your user experience and facilitate interactions on the platform.
            2.2 Usage Data
            We collect information about your interactions with our platform, including:
            {'\n'} {'\n'}
            IP address: Used to determine your geographic location and help detect and prevent fraud.
            Browser type: Knowing your browser type helps us optimize the platform’s performance across different browsers.
            Device information: We collect data about your device to improve compatibility and provide better service.
            Pages visited: Tracking the pages you visit helps us understand your preferences and improve the content and layout of our site.
            Time spent on pages: This data helps us analyze the attractiveness of our content and identify areas for improvement.
            Click data: Understanding what you click on helps us optimize navigation and user interface for a better experience.
            2.3 Cookies and Tracking Technologies
            We use cookies and similar tracking technologies to monitor activity on our platform and store certain information. You can set your browser to refuse all cookies or to indicate when a cookie is being sent. However, if you do not accept cookies, you may not be able to use some parts of our service effectively.
            {'\n'} {'\n'}
            3. How We Use Your Information
            3.1 To Provide and Maintain Our Service
            We use your information to provide our services, including processing payments, providing customer support, and ensuring the security of our platform. This includes using your data for user authentication, transaction processing, and maintaining your account settings. By doing so, we ensure the reliability of our services and the security of your interactions with AlemX.
            {'\n'} {'\n'}
            3.2 To Improve Our Services
            Your usage data helps us understand how you use AlemX, enabling us to enhance the user experience, fix issues, and develop new features. For example, by analyzing which features are most popular or where users encounter difficulties, we can prioritize updates and new developments that will be most beneficial to our users. Continuous improvement is key to providing a platform that meets the evolving needs of our community.
            {'\n'} {'\n'}
            3.3 To Communicate with You
            We may use your personal information to send you updates, newsletters, and promotional materials. These communications can include information about new features, changes to our services, special offers, and other relevant news. You have the option to opt out of receiving these communications at any time by following the unsubscribe instructions included in these emails or by contacting our support team.
            {'\n'} {'\n'}
            3.4 To Comply with Legal Obligations
            We may use your information to comply with legal obligations, resolve disputes, and enforce our terms and policies. This includes using your data to respond to legal requests, prevent fraud, and ensure lawful use of our platform. We strive to act with transparency and integrity, and your data helps us maintain these standards.
            {'\n'} {'\n'}
            4. How We Share Your Information
            4.1 With Your Consent
            We may share your information with third parties when you have given us explicit consent to do so. This means that we will share your personal data with other companies, organizations, or individuals only when you have actively agreed to it. You can withdraw your consent at any time, and we will always respect your preferences regarding the sharing of your information.
            {'\n'} {'\n'}
            4.2 Service Providers
            We may share your information with third-party service providers who perform services on our behalf, such as payment processing, data analysis, and marketing services. These service providers are contractually obligated to protect your information and use it only for the purposes for which it was shared. We carefully select these partners to ensure that they adhere to the same high standards of data protection that we do.
            {'\n'} {'\n'}
            4.3 Business Transfers
            In the event of a merger, acquisition, or sale of assets, your information may be transferred. We will notify you before your information is transferred and becomes subject to a different privacy policy. Business transfers can help us grow and improve our services, but we are committed to ensuring the protection of your privacy throughout these processes.
            {'\n'} {'\n'}
            4.4 Legal Requirements
            We may disclose your information if required to do so by law or in response to valid requests by public authorities. This includes complying with court orders, subpoenas, or other legal processes. We are committed to protecting your rights and will only share information to the extent necessary to comply with our legal obligations.
            {'\n'} {'\n'}
            5. Your Data Protection Rights
            5.1 Access and Update
            You have the right to access and update your personal information at any time through your account settings. This means you can view the data we hold about you and correct any inaccuracies. Maintaining accurate and up-to-date information helps us provide you with the best possible service.
            {'\n'} {'\n'}
            5.2 Data Portability
            You have the right to request a copy of your personal information that we hold about you in a structured, machine-readable format. This allows you to move, copy, or transfer your data to another service. We will provide this information to you in a timely manner and in a format that is easy to understand.
            {'\n'} {'\n'}
            5.3 Deletion
            You have the right to request the deletion of your personal information, subject to certain exceptions. For example, we may need to retain certain data to comply with legal obligations or for legitimate business purposes. We will always inform you of the reasons if we cannot fully comply with your deletion request.
            {'\n'} {'\n'}
            5.4 Restriction of Processing
            You have the right to request the restriction of processing of your personal information under certain conditions. This means you can limit the ways we use your data even if we are not required to delete it. This right can be exercised if you believe the information we hold is inaccurate, our processing is unlawful, or we no longer need the data for the purposes for which it was collected.
            {'\n'} {'\n'}
            5.5 Objection to Processing
            You have the right to object to the processing of your personal information if we rely on legitimate interests as the legal basis. If you raise an objection, we will stop processing your data for the specified purposes unless we can demonstrate compelling legitimate grounds for the processing that override your interests, rights, and freedoms.
            {'\n'} {'\n'}
            6. Security of Your Information
            We implement administrative, technical, and physical security measures to protect your personal information. These measures include:
            {'\n'} {'\n'}
            Encryption: We use advanced encryption methods to protect your data both in transit and at rest. This includes the use of SSL/TLS for secure data transmission over the internet.
            Access Controls: We employ strict access controls to ensure that only authorized personnel have access to your personal data. This includes role-based access and regular audits of access logs.
            Secure Storage: Your data is stored in secure data centers with robust physical security measures such as biometric access controls, surveillance, and 24/7 security personnel.
            Incident Response Plans: We have comprehensive incident response plans in place to address any data breaches or security incidents. This includes rapid detection, containment, and remediation protocols, as well as communication strategies to inform affected individuals and regulatory bodies as required.
            While we have taken steps to safeguard the information you provide, please be aware that no security system is perfect or impenetrable. We continuously monitor our systems for potential vulnerabilities and attacks to ensure the safety of your data.
            {'\n'} {'\n'}
            7. Children's Privacy
            AlemX does not knowingly collect or solicit personal information from children under the age of 13. If we become aware that we have collected personal information from a child under 13 without parental consent, we will take steps to delete that information as soon as possible. If you believe that we might have any information from or about a child under 13, please contact us at privacy@alemx.com.
            {'\n'} {'\n'}
            8. Changes to This Privacy Policy
            We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Effective Date" at the top. Any changes will be effective when they are posted on this page. You are advised to review this Privacy Policy periodically for any changes to ensure that you are aware of how we are protecting your information.
            {'\n'} {'\n'}
            9. Cookie Policy
            9.1 What Are Cookies?
            Cookies are small text files that are stored on your device when you visit a website. They help the website remember your preferences and actions over a period of time, so you don’t have to re-enter them whenever you come back to the site or browse from one page to another.
            {'\n'} {'\n'}
            9.2 Types of Cookies We Use
            Essential Cookies: These cookies are necessary for the website to function properly. They allow you to navigate the site and use its features, such as accessing secure areas.
            Performance Cookies: These cookies collect information about how visitors use a website, such as which pages are visited most often and if they receive error messages. This helps us improve the performance of our website.
            Functionality Cookies: These cookies allow the website to remember choices you make (such as your username, language, or region) and provide enhanced, more personalized features.
            Targeting/Advertising Cookies: These cookies are used to deliver advertisements more relevant to you and your interests. They also help limit the number of times you see an ad and measure the effectiveness of advertising campaigns.
            9.3 How We Use Cookies
            We use cookies for the following purposes:
            {'\n'} {'\n'}
            To provide and personalize our service: Cookies help us remember your settings and preferences, so you don't have to re-enter them each time you visit.
            To analyze the usage of our platform and improve its operation: By tracking how users interact with our site, we can identify areas for improvement and optimize the user experience.
            To deliver advertisements that may interest you: Cookies allow us to show you relevant ads based on your browsing behavior.
            To remember your preferences and settings: Cookies store information about your preferences, such as language settings, to enhance your experience.
            9.4 Managing Cookies
            You can manage cookies through your browser settings. You can delete existing cookies and configure your browser to refuse new cookies. However, if you refuse cookies, some features of our service may not be available. Most browsers provide instructions on how to configure your cookie settings in the "Help" section.
            {'\n'} {'\n'}
            You have the right to choose whether or not to accept cookies. Most web browsers automatically accept cookies, but you can usually modify your browser settings to decline cookies if you prefer. Here’s how you can manage your cookie preferences:
            {'\n'} {'\n'}
            Google Chrome
            Mozilla Firefox
            Safari
            Microsoft Edge
            Opt-Out Tools: Several tools and services are available online to help you manage your cookie preferences, such as:
            {'\n'} {'\n'}
            Network Advertising Initiative
            Digital Advertising Alliance
            Please note that if you choose to disable cookies, some features of our website may not function correctly or may be less efficient.
            {'\n'} {'\n'}
            10. Policy on Third-Party Services
            10.1 Integration with Third-Party Services
            We may integrate third-party services on our platform, such as payment systems, analytics tools, and social networks. These third-party services may collect information about you according to their own privacy policies. We choose our partners carefully to ensure they uphold the same standards of data protection that we do.
            {'\n'} {'\n'}
            10.2 Responsibility for Third-Party Services
            We are not responsible for the privacy practices or content of third-party services. We recommend you review the privacy policies of these services before using them. While we strive to work with reputable providers, we cannot control their privacy practices.
            {'\n'} {'\n'}
            11. International Data Transfers
            11.1 Data Transfers Abroad
            Your personal data may be transferred to and processed in other countries where data protection laws may differ from those in your country. In such cases, we take measures to ensure your data is protected in accordance with this Privacy Policy. These measures include using standard contractual clauses approved by the European Commission and other legal mechanisms.
            {'\n'} {'\n'}
            11.2 Data Protection in International Transfers
            We use standard contractual clauses approved by the European Commission and other legal mechanisms to ensure the protection of your data during international transfers. These measures help ensure that your personal data is treated securely and in accordance with applicable laws, regardless of where it is processed.
            {'\n'} {'\n'}
            12. Contact Us
            If you have any questions about this Privacy Policy, please contact us at:
            {'\n'} {'\n'}
            Email: privacy@alemx.com
            Legal Address: AlemX Limited, Intershore Chambers, Road Town, Tortola, British Virgin Islands, VG1110
        </TextPrimary>
      </ScrollView>
    </SafeAreaView>
  );
}

export default TermsAndConditionsScreen;
