# 🛡️ CivicShield Frontend Presentation Guide & Viva Q&A

This document serves as your complete handbook to present the **CivicShield Frontend Architecture** to external examiners for your final year MCA project, followed by a list of potential questions they might ask and how to answer them.

---

## 1. Frontend Architecture & Tech Stack

### Core Technologies
*   **Library:** React 18 (Single Page Application - SPA)
*   **Build Tool:** Vite (for fast, optimized hot module reloading and build processing)
*   **Styling:** Tailwind CSS + DaisyUI (for a dark theme, modern responsive layout, and glassmorphic designs)
*   **State Management:** React Context API (for global authentication and user session states)
*   **Routing:** React Router DOM v6 (declarative client-side routing)
*   **Charts/Analytics:** Recharts (responsive SVG charts for reports, priority breakdown, and category statistics)
*   **HTTP Client:** Axios (configured with interceptors to automatically attach JWT authorization headers)

---

## 2. Walkthrough of the User Interface & Routing

The frontend structure is configured in [App.jsx](file:///c:/Users/Dhriti/Downloads/Project%20Civicshield%20final/Project%20Civicshield/frontend/src/App.jsx) and split into three core access areas:

### A. Public Grievance Portal (No Authentication Required)
1.  **Landing Page (`/`):** Hero section explaining how CivicShield protects whistleblowers and outlines the reporting process.
2.  **Report Portal (`/report`):** The core whistleblower interface ([ReportPortal.jsx](file:///c:/Users/Dhriti/Downloads/Project%20Civicshield%20final/Project%20Civicshield/frontend/src/pages/ReportPortal.jsx)).
    *   **Tab 1 - AI Ethics Advisor:** A conversational chat interface. The whistleblower selects their organization, causing active compliance policies to load. They converse with an AI chatbot that explains compliance rules and whistleblower rights.
    *   **Tab 2 - Submit Report:** A form where users submit a grievance. Whistleblowers can optionally input a **Secret Phrase** (which generates a cryptographic `claimHash` on the backend) to track this report anonymously.
3.  **Track Report (`/track`):** A portal ([TrackReport.jsx](file:///c:/Users/Dhriti/Downloads/Project%20Civicshield%20final/Project%20Civicshield/frontend/src/pages/TrackReport.jsx)) where a whistleblower inputs their 16-character Tracking ID and optional **Secret Phrase** to:
    *   Monitor the report's progress (Timeline).
    *   Read the AI-generated executive summary.
    *   Chat securely and anonymously with Assigned Investigators.

### B. Authenticated Roles & Dashboards
The application utilizes [ProtectedRoute.jsx](file:///c:/Users/Dhriti/Downloads/Project%20Civicshield%20final/Project%20Civicshield/frontend/src/components/ProtectedRoute) to enforce Role-Based Access Control (RBAC):

1.  **SuperAdmin Dashboard (`/superadmin`):**
    *   Global platform metrics (total tenants, global reports).
    *   Tenant/Organization management (creating new organizations, suspending compromised ones, managing administrative accounts).
2.  **OrgAdmin & Investigator Dashboard (`/orgadmin`):**
    *   **Dashboard & Analytics:** Visualizes report trends, category breakdown, case priority, and average resolution rates using Recharts.
    *   **Case Triaging & Details:** Detailed case review including decryption of the grievance, viewing evidence files, updating case status/priority, and communicating with the anonymous reporter.
    *   **AI Drafting & Approval:** If a reporter sends a chat message, the system drafts a response. The investigator can review, edit, and click **Approve AI Draft** to send it.
    *   **Policy Management:** Where compliance guidelines are defined. Active policies are dynamically sent to the AI Ethics Advisor to guide whistleblowers.
3.  **Reporter Dashboard (`/reporter`):**
    *   For registered reporters to monitor their active grievances in one dashboard and communicate with investigators.

---

## 3. Key Technical Frontend Implementation Patterns

### Global State & Authentication
*   Session state is managed using the `AuthProvider` Context in [AuthContext.jsx](file:///c:/Users/Dhriti/Downloads/Project%20Civicshield%20final/Project%20Civicshield/frontend/src/context/AuthContext.jsx).
*   During login, a JSON Web Token (JWT) is returned from the server and saved in `localStorage`.
*   An Axios instance in [axios.js](file:///c:/Users/Dhriti/Downloads/Project%20Civicshield%20final/Project%20Civicshield/frontend/src/api/axios.js) interceptor checks `localStorage` for `cs_token` and automatically appends it to all requests:
    ```js
    api.interceptors.request.use(cfg => {
      const token = localStorage.getItem('cs_token');
      if (token) cfg.headers.Authorization = `Bearer ${token}`;
      return cfg;
    });
    ```
*   A response interceptor captures any `401 Unauthorized` responses (token expired or invalid) to automatically log the user out and redirect them to `/login`.

---

## 4. Potential Viva Questions & Strategic Answers

### Q1: How does your frontend secure the whistleblower's identity?
> **Answer:** Whistleblower security is achieved on multiple levels. First, the frontend provides **anonymous reporting without logging in**. Second, the interface explicitly reminds reporters not to include personally identifying details. Third, when files are uploaded, the backend automatically strips EXIF/GPS metadata so the files cannot be traced back to the sender's device. Fourth, all report text content is encrypted before storage, preventing database administrators or hackers from reading it.

### Q2: What is the purpose of the "Secret Phrase" on submission, and how is it handled?
> **Answer:** The secret phrase allows anonymous reporters to return to the website and securely view updates or message investigators without registering an account. On submission, the phrase is sent to the backend where it is cryptographically hashed (`SHA-256`) and stored as `claimHash`. To track the report, the user must input the secret phrase. The backend hashes it and verifies it against the `claimHash` to permit viewing, keeping the tracking route protected.

### Q3: How is Role-Based Access Control (RBAC) implemented on the frontend?
> **Answer:** We use React Router DOM wrapped in a custom `<ProtectedRoute>` component. This component checks the user's role stored in the global authentication context. If the user attempts to access a route that they do not have permissions for (e.g. a Reporter attempting to open `/superadmin`), the route guard intercepts the render and redirects them to their default dashboard or the login screen.

### Q4: How does the AI chatbot know about specific organization policies?
> **Answer:** When a user selects their organization in the dropdown, the frontend fetches the active compliance policies for that tenant. When the user sends a message, the frontend packages the message, the active policies, and the conversation history, and sends it to `/api/chat`. The backend feeds the specific policies directly into the LLM system prompt, allowing the AI to cite policies dynamically while maintaining strict tenant isolation.

### Q5: Storing JWT tokens in `localStorage` has XSS risks. How do you mitigate this?
> **Answer:** While storing tokens in `localStorage` is convenient for SPAs, we protect our application against Cross-Site Scripting (XSS) by using strict Content Security Policies (CSP), ensuring all user-generated content (like report text and messages) is properly sanitized, and utilizing security headers like `Helmet` on the backend to restrict unauthorized scripts.

### Q6: What happens if the AI service fails or the API key is invalid?
> **Answer:** The system is built to fail gracefully. In the event of an API failure, network issue, or invalid key, the service immediately falls back to a deterministic rule-based Mock Advisor. This ensures that the user is never met with a broken screen or a crash, and is still guided through standard whistleblower protections.
