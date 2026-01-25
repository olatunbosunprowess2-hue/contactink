# ContactInk Project Plan

## 1. The Core Value Proposition (The "Why")
**Goal:** Transform the "contact" from a static digital index card into a dynamic hub.

**Current Problem:**
*   **Context collapse:** Same phone number for boss, date, and Craigslist seller.
*   **Static data:** Outdated info when portfolio or handles change.
*   **Friction:** Sharing socials is cumbersome.

**ContactInk Solution:**
*   **Contextual Sharing:** Professional Profile link vs. Social Profile QR code.
*   **Dynamic Updates:** Updates reflect instantly for everyone.
*   **Privacy First:** Phone numbers are optional. Primary connector is the ContactInk link/ID.

## 2. Feature Deep Dive & Suggestions

### A. Multiple Profiles (The Core Engine)
*   Separate profiles for Personal, Business, Hobby, etc.
*   **Granular Permissions:** Toggle specific items for specific people.
*   **Profile Templates:** Pre-built templates (Freelancer, Founder, etc.).

### B. Rich Content Linking
*   Link socials, mails, websites.
*   **Integrations:** Embed Spotify playlists, Calendly booking.
*   **Product Showcase:** Carousel of products with "Buy Now" links.

### C. The 3D Card & 2D Export
*   **Utility:** 3D card with functional UI (flip for QR, interactive elements).
*   **2D Export:** High-quality export for email signatures, social headers.

### D. Sharing Mechanisms
*   Unique links, QR codes, "default" profile.
*   **Widget Support:** iOS/Android widgets for quick QR access.

## 3. The Critical Challenge: The "Network Effect"
*   **Success Path:** Web Receiver.
    *   Scan QR (standard camera) -> Beautiful Mobile Web Page -> Actionable Links & 2D Card.
    *   **Hook:** "Save this contact and get updates automatically with ContactInk App."

## 4. Proposed Roadmap (MVP)

### Phase 1 (The Basics)
*   User accounts.
*   Create 2 distinct profiles (Work/Personal).
*   Add basic links (Phone, Email, LinkedIn, Instagram).
*   Generate unique web link & QR code.
*   **Crucial:** Mobile web view for recipients.

### Phase 2 (The "Save" Ecosystem)
*   "Scan and save" to specific "My ContactInks" dashboard.
*   Dynamic update feature.

### Phase 3 (The Polish)
*   3D Card generation.
*   Product listing embeds.
*   Home screen widgets.
*   Analytics.

## 5. User Flow & UI Breakdown

### Core User Flow
1.  **Onboarding:** Sign Up -> Claim Handle -> Create Primary Profile.
2.  **Dashboard:** View Primary 3D card.
3.  **Switching:** Toggle Personal/Business.
4.  **Sharing:** Share QR/Link.
5.  **Connecting:** Scan -> Save to Network.

### Dashboard (Home Screen)
*   **Header:** Menu, Logo, Notification, Avatar.
*   **Stage (Hero):** Interactive 3D Card (Flip for QR, Swipe for Profile Switch).
*   **Control Center:** Profile Selector (Pill Tabs), Action Grid (Share, Show QR, Edit, Export 2D).
*   **Link Stack:** Scrollable list of active links with toggle switches.
*   **Bottom Nav:** Home, Network, Scan, Analytics.

### Profile Builder (Editing)
*   **Identity:** Name, Display Name, Tagline, Avatar.
*   **Link Tree:** Add Block (Social, Contact, File, Product). Drag & Drop.
*   **Visuals:** Card Theme, 3D Effect settings.

### Network (Contacts List)
*   **Live Indicator:** Green dot for updates.
*   **Detail View:** Live profile view (not static).
*   **Save to Device:** Export to native contacts.

## 6. Data Structure
*   **User:** ID, Email, Password.
*   **Profile:** Profile_ID -> User_ID, Type, Theme_Settings.
*   **Links:** Link_ID -> Profile_ID, Type, Visibility.
