# BITTY DUCK BLAST

## Overview
A 2D duck shooting game featuring a furry orange character as the main shooter. Players tap or click to shoot flying ducks, with progressive difficulty and score tracking.

## Core Gameplay
- Main character positioned at the bottom of the screen, visually inspired by the uploaded orange furry character, equipped with a shotgun
- Game begins with a 3-second countdown timer displayed on screen (3, 2, 1, Go!) before ducks appear
- Countdown maintains smooth visual and audio transitions to keep user engagement intact
- Ducks fly across the screen from different directions after countdown completes
- Players tap/click anywhere on the screen to shoot at ducks
- Successfully hitting a duck creates an animated bitcoin symbol explosion effect that replaces the duck
- Game continues until player runs out of ammunition or time
- Touch detection accuracy ensures that hitting a duck registers precisely when the crosshair or touch point actually intersects the duck sprite
- Collision detection uses accurate hitbox alignment for responsive touch gameplay

## Level Progression
- Game starts at Level 1 with slow-moving ducks
- Each level increases difficulty by:
  - Progressively faster duck movement speed that increases with each level advancement
  - Duck speed increases are visually noticeable to players as they progress
  - More ducks appearing simultaneously
  - Smaller duck targets
- Player advances to next level after shooting a certain number of ducks
- Base speed of newly spawned ducks increases with each level, creating a cumulative difficulty curve

## Duck Movement System
- Ducks have a base movement speed that scales with the current level
- Speed increases are applied to all new ducks spawned after level progression
- Movement speed progression creates a challenging and engaging gameplay experience
- Speed changes are immediately apparent to players through visual duck movement

## Scoring System
- Points awarded for each duck shot
- Bonus points for consecutive hits
- Score multiplier increases with higher levels
- Player's final score is accurately maintained from game completion through the entire submission process
- Score must never reset to zero during the submission flow

## Game Over Detection and Flow - Version 64 Logic
- Game over detection logic triggers consistently regardless of rapid gameplay, countdown completion, or repeated sessions
- When any game-ending condition is met (ammunition depleted, time expired, or other end conditions), the game immediately transitions to the GameOverDialog
- GameOverDialog transition is guaranteed for all users after every game round completion on all devices
- Robust safeguards ensure that if the game enters a "score 0" state or no score is detected, it still transitions properly to the GameOverDialog instead of freezing
- Game over state detection includes comprehensive validation to handle edge cases and rapid gameplay scenarios
- Post-game score submission flow reliably transitions to "register mode" (GameOverDialog) for all users without exception across all device types
- GameOverDialog appears consistently after game completion regardless of score value or game session conditions

## Authentication and Score Registration - Version 64 Stable Implementation
- Players can play the game without signing in
- When the game ends, display a prompt asking if they want to register their score to the leaderboard
- Player's actual final score remains visible and preserved throughout the entire score registration process in the GameOverDialog
- GameOverDialog must keep the player's final score displayed until score submission is confirmed successful
- If the player chooses to register, prompt them to sign in with Internet Identity
- After successful login, the system performs authentication and nickname state check using the stable version 64 logic
- Profile checking state ("Checking your profile...") must never freeze and always complete within reasonable time limits
- Backend provides reliable methods to check if an authenticated user already has a stored nickname using version 64 implementation
- Returning users with existing nicknames are automatically recognized and bypass nickname entry completely, proceeding directly to score submission without any prompts or delays
- Frontend logic ensures returning users skip nickname prompts entirely based on cached nickname status from version 64
- For returning users: authentication check immediately proceeds to score submission without prompting for nickname re-verification or re-entry
- For new users: system prompts for nickname entry only after confirming no existing nickname is found through reliable backend queries
- Nicknames must be unique - if a nickname is already taken during initial registration, show error message: "An Internet Identity already uses this nickname, please choose another one"
- Store each nickname permanently linked to that Internet Identity in backend storage
- Backend registerNicknameAndScore and updateScore functions must be called correctly from the frontend submit button
- Score submission system ensures the exact score displayed in GameOverDialog matches the score saved to the leaderboard
- Only authenticated Internet Identity users can submit scores to the backend
- Registration flow includes comprehensive error handling and recovery mechanisms to prevent UI freezing or getting stuck in loading states

## High Score Tracking - Version 64 Stable Data Management
- Backend stores player high scores with nicknames and Internet Identity principal addresses and timestamps
- Only authenticated users can submit scores to the backend
- Backend validates caller's Internet Identity before accepting score submissions
- Score submission system ensures completed game scores are correctly sent and saved to the backend leaderboard
- Score submission automatically associates the score with the player's Internet Identity principal and chosen nickname
- Each Internet Identity can only have one score recorded - when a user submits a new score, if it's higher than their existing score, the old score is replaced; if lower or equal, the existing score remains unchanged and is never overwritten
- Backend logic ensures that high scores are never overwritten by lower scores, maintaining the highest scores achieved by each player
- Backend maintains data integrity between score submissions through proper initialization and verification mechanisms
- New score submissions trigger immediate backend updates for the all-time leaderboard
- Backend includes robust error handling for score submission failures
- After each game completion, scores for the all-time leaderboard are submitted successfully and appear correctly in the leaderboard with immediate verification

## Weekly Leaderboard System
- Backend stores weekly scores separately from all-time scores
- Weekly scores track player performance within the current week period
- Weekly leaderboard resets automatically every Sunday at 23:59 UTC
- Reset logic clears all weekly scores back to zero while preserving all-time scores
- Backend implements reliable automatic reset timing that functions post-deployment
- Weekly scoring logic operates independently from all-time leaderboard scoring
- Each score submission updates both all-time and weekly leaderboards appropriately
- Weekly leaderboard displays top scores achieved during the current week period
- Reset timing is tested to ensure automatic triggers function reliably without affecting all-time data

## Nickname Management - Version 64 Stable Implementation
- Backend stores unique nicknames linked to Internet Identity principals with robust persistence
- Backend validates nickname uniqueness before allowing registration
- Backend provides reliable nickname lookup methods that work consistently across different browsers and devices
- Backend implements comprehensive nickname retrieval logic that handles network timeouts and connection issues gracefully
- Nicknames are permanently stored using Internet Identity principals as the primary key, ensuring cross-device accessibility
- Nicknames are permanent once chosen and linked to an Internet Identity
- Backend nickname check methods include proper error handling and fallback mechanisms to prevent frontend freezing
- Frontend implements reliable nickname state caching with proper validation and refresh mechanisms that recognize returning users consistently
- Nickname verification includes timeout protection and retry logic to prevent indefinite loading states

## Data Integrity and Leaderboard - Version 64 Stable Implementation with Historical Data Restoration
- Backend implements permanent storage for all-time scores that are never cleared during resets or deployments
- All existing all-time scores must be preserved and displayed correctly exactly as they were in Version 64
- All-time leaderboard data is stored in a persistent data structure that is immune to resets
- Backend ensures complete data restoration after canister redeployments or restarts using Version 64 implementation
- All existing scores are preserved and displayed correctly using Version 64 logic
- Backend ensures complete data restoration after canister redeployments or restarts using Version 64 implementation
- Leaderboard data integrity is maintained between score submissions using Version 64 mechanisms
- Backend prevents empty leaderboard displays through robust data restoration mechanisms from Version 64
- All-time scores are permanently preserved and never reset or lost using Version 64 storage methods
- Backend implements failsafe mechanisms to recover and display all historical score data using Version 64 logic
- Data persistence ensures continuity of all player achievements across deployments using Version 64 implementation
- Score submission and leaderboard population are validated to work consistently across all devices and browsers using Version 64 logic
- No score data is deleted in future deployments, preserving all-time scores using Version 64 methods
- After each game completion, verification ensures scores appear correctly in the all-time leaderboard using Version 64 implementation
- Backend must restore all historical all-time high scores that were previously deleted during resets or redeployments
- All-time leaderboard is permanently locked against future automatic resets or wipes
- Backend implements persistent storage verification mechanisms to ensure all-time scores survive re-deployments and updates
- Historical data restoration ensures every previous player entry reappears on the live all-time leaderboard

## Player Personal Best Scores - Version 64 Implementation
- Backend provides methods to retrieve individual player's personal best scores using Version 64 logic
- Backend returns player's highest score when queried with their Internet Identity principal using Version 64 implementation
- Backend handles cases where player has no previous scores and returns appropriate default values using Version 64 logic
- Personal best score queries are used in the GameOverDialog to display comparison information using Version 64 implementation
- Frontend correctly displays player's best score after score submission with immediate validation using Version 64 logic

## Leaderboard Display - Version 64 Implementation with Weekly Feature
- Dual leaderboard system displaying both "All-Time High Scores" and "Weekly High Scores"
- All-time leaderboard displays the top 20 highest scores ever achieved using Version 64 implementation
- Weekly leaderboard displays the top 20 highest scores for the current week period
- Leaderboard displays player nicknames as identifiers using Version 64 display logic
- Frontend queries shared backend data to display all players' scores from the canister using Version 64 methods
- Leaderboard shows all existing scores from all users, ensuring global visibility of shared leaderboard using Version 64 implementation
- Backend provides query methods that return all stored scores for both all-time and weekly leaderboards using Version 64 logic
- Frontend refreshes leaderboard data by querying the backend on each visit to ensure current shared data is displayed using Version 64 implementation
- Frontend refreshes leaderboard data immediately after every score submission to show the latest updates with verification using Version 64 logic
- Both leaderboards must update when a new score is submitted using Version 64 implementation
- UI reflects new entries immediately after submission in both leaderboard views using Version 64 logic
- Leaderboard UI supports scrolling functionality to allow users to smoothly scroll through all player rankings using Version 64 implementation
- Player nicknames are clickable using Version 64 implementation
- Clicking a player nickname opens a popup showing the player's nickname and Internet Identity principal details using Version 64 logic
- Players can view their personal best scores when logged in using Version 64 implementation
- Leaderboard data refreshes properly across sessions and deployments using shared backend queries for consistency with Version 64 logic
- After each score submission, immediate verification ensures scores appear correctly in both leaderboards using Version 64 logic
- Weekly leaderboard includes visible label stating "Resets every Sunday at 23:59 UTC"

## Audio
- Duck-style background music plays continuously during gameplay, looped seamlessly
- Background music starts when gameplay begins and stops when exiting to menu or leaderboard screens
- Shotgun blast sound effect plays each time the player shoots
- Sound effects for hitting ducks with bitcoin explosion
- Immersive duck sounds including quacking when ducks appear, fly across the screen, or when shots are missed
- All audio effects are properly volume balanced to ensure clear gameplay experience
- Duck audio effects blend harmoniously with existing background music and shooting sound effects

## Visual Effects
- When a duck is hit, it explodes into animated bitcoin symbols
- Bitcoin explosion animation replaces the duck sprite temporarily before disappearing

## Game State
- All active game state (current score, level, duck positions, ammunition, duck speeds) managed in frontend
- Only high scores and nicknames are persisted to backend storage with associated principal IDs

## User Interface - Version 64 Stable Implementation
- Game screen with score display
- Level indicator
- Ammunition counter
- Pause/resume functionality
- 3-second countdown display (3, 2, 1, Go!) on game start screen before gameplay begins
- Game over screen displays the player's actual final score at all times and ensures the score remains visible throughout the entire score registration process without being reset or replaced by "0" using Version 64 logic
- GameOverDialog maintains the player's final score display and does not close automatically using Version 64 implementation
- GameOverDialog displays two navigation buttons: "Play Again" and "Main Menu" using Version 64 logic
- "Play Again" button restarts a new game session immediately using Version 64 implementation
- "Main Menu" button returns the player to the start page without losing any saved scores or nicknames using Version 64 logic
- GameOverDialog remains open until one of the navigation buttons is clicked using Version 64 implementation
- GameOverDialog displays "PERSONAL BEST" field when a player is authenticated showing the player's highest score using Version 64 logic
- Personal best scores are fetched from the backend and displayed clearly under the current score for comparison using Version 64 implementation
- Personal best score display helps players understand if their current score qualifies for submission using Version 64 logic
- GameOverDialog correctly updates and displays the player's best score after submission using Version 64 implementation
- GameOverDialog frontend logic ensures returning users with existing nicknames bypass nickname prompts automatically without delays or additional verification steps using Version 64 logic
- High score leaderboard accessible from main menu with both all-time and weekly views using Version 64 implementation
- Leaderboard page has a baby blue background color applied consistently across the entire page
- The leaderboard section maintains its orange background color for good contrast with the baby blue page background
- All text within the leaderboard section (including nicknames, scores, headings) uses black lettering for optimal readability
- The leaderboard top banner area displays the uploaded photo featuring the orange furry character with shotgun surrounded by flying ducks, fitting naturally within the header section without overlapping leaderboard text
- Main menu displays the title "BITTY DUCK BLAST" prominently
- User authentication status indicator "Signed in as:" positioned at the top of the main page for better visibility
- All UI text, window titles, and metadata consistently use "BITTY DUCK BLAST" as the application name
- Application content language is English
- Clickable player nicknames in leaderboards that open popups showing nickname and principal details using Version 64 implementation
- Score registration prompts and nickname selection interface using Version 64 logic
- Nickname uniqueness validation error messages using Version 64 implementation
- Stable loading state management that prevents UI freezing during authentication and profile checks using Version 64 logic
- Robust error handling for authentication timeouts and connection issues using Version 64 implementation
- Clear error messages and manual retry buttons when automatic recovery fails using Version 64 logic
- Profile checking state includes progress indicators and never freezes indefinitely using Version 64 implementation
- Game consistently enters "register mode" when a game ends across all devices without freezing or getting stuck using Version 64 logic

## Footer Branding
- Animated clickable "BITTYONICP.COM" footer link appears only on the main menu page (MainMenu.tsx)
- Footer link is hidden or removed from the Leaderboard (Leaderboard.tsx) and Game (GameScreen.tsx) pages
- On the main menu, text is large and bold, linking to https://bittyonicp.com
- Text features animated breathing effect where letters gently inflate and deflate
- Text smoothly rotates through color hues consistent with the game's theme colors
- Link remains clickable throughout the animation
- Text is visually centered at the bottom of the main menu page
- Responsive design ensures the text displays properly across all devices

## Footer Thank You Message
- A thank you message appears directly above the animated "BITTYONICP.COM" link on the main menu page only
- The message reads: "Thank you for playing one of our feature games! If you enjoyed the game and want more, take a look at what else we are building at 'BITTY ON ICP'"
- Message is styled in a friendly, playful font consistent with the game's design
- Text is centered above the footer link with appropriate spacing
- Message uses black color for improved readability
- Responsive design ensures proper display across all devices
- Message appears only on the main menu page and is hidden from leaderboard and gameplay screens

## Main Menu Animation
- Main menu features animated duck sprites flying across the screen at random heights and intervals
- Ducks use the same sprites as in the actual gameplay to maintain visual consistency
- Duck movement mimics the smooth flight behavior from the game
- Ducks appear periodically to create a dynamic, alive feeling without cluttering the interface
- Duck animations maintain full clarity and consistent visual quality with no distortion or blur
- Animation creates an engaging preview of the gameplay experience
