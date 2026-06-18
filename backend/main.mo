import OrderedMap "mo:base/OrderedMap";
import Time "mo:base/Time";
import Text "mo:base/Text";
import Nat "mo:base/Nat";
import Principal "mo:base/Principal";
import Iter "mo:base/Iter";
import Array "mo:base/Array";
import Debug "mo:base/Debug";
import AccessControl "authorization/access-control";
import Storage "blob-storage/Storage";
import MixinStorage "blob-storage/Mixin";



persistent actor BittyDuckBlast {
  let accessControlState = AccessControl.initState();
  transient let textMap = OrderedMap.Make<Text>(Text.compare);
  transient let principalMap = OrderedMap.Make<Principal>(Principal.compare);
  transient let natMap = OrderedMap.Make<Nat>(Nat.compare);

  var allTimeScores : OrderedMap.Map<Principal, Nat> = principalMap.empty();

  var nicknames : OrderedMap.Map<Text, Principal> = textMap.empty();
  var playerNicknames : OrderedMap.Map<Principal, Text> = principalMap.empty();

  var weeklyScores : OrderedMap.Map<Principal, Nat> = principalMap.empty();
  var weeklyHighScores : OrderedMap.Map<Nat, (Principal, Time.Time)> = natMap.empty();
  var lastWeeklyReset : Time.Time = 0;
  var leaderboardResetsEnabled : Bool = true;

  // File tracking
  public type Data = {
    id : Text;
    blob : Storage.ExternalBlob;
    name : Text;
  };

  // Include MixinStorage
  let storage = Storage.new();
  include MixinStorage(storage);

  public type Score = {
    principal : Principal;
    nickname : Text;
    score : Nat;
    timestamp : Time.Time;
  };

  type PlayerScores = {
    highScore : ?Nat;
  };

  // User profile type as required by authorization instructions
  public type UserProfile = {
    nickname : Text;
    highScore : ?Nat;
  };

  // All-time high scores: sorted map from score to (Principal, timestamp)
  var highScores : OrderedMap.Map<Nat, (Principal, Time.Time)> = natMap.empty();

  // Player records: map from Principal to their personal bests
  var playerScores : OrderedMap.Map<Principal, PlayerScores> = principalMap.empty();

  public shared ({ caller }) func initializeAccessControl() : async () {
    AccessControl.initialize(accessControlState, caller);
  };

  public query ({ caller }) func getCallerUserRole() : async AccessControl.UserRole {
    AccessControl.getUserRole(accessControlState, caller);
  };

  public shared ({ caller }) func assignCallerUserRole(user : Principal, role : AccessControl.UserRole) : async () {
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  // User profile management functions as required by authorization instructions
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can access their profile");
    };

    switch (principalMap.get(playerNicknames, caller)) {
      case null { null };
      case (?nickname) {
        let scores = principalMap.get(playerScores, caller);
        ?{
          nickname;
          highScore = switch (scores) {
            case null { null };
            case (?s) { s.highScore };
          };
        };
      };
    };
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Debug.trap("Unauthorized: Can only view your own profile");
    };

    switch (principalMap.get(playerNicknames, user)) {
      case null { null };
      case (?nickname) {
        let scores = principalMap.get(playerScores, user);
        ?{
          nickname;
          highScore = switch (scores) {
            case null { null };
            case (?s) { s.highScore };
          };
        };
      };
    };
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only users can save profiles");
    };

    // Update nickname if changed
    let trimmedNickname = Text.trim(profile.nickname, #char ' ');
    if (trimmedNickname.size() == 0) {
      Debug.trap("Nickname cannot be empty");
    };

    // Check if nickname is already taken by another user
    switch (textMap.get(nicknames, trimmedNickname)) {
      case (?existing) {
        if (not Principal.equal(existing, caller)) {
          Debug.trap("An Internet Identity already uses this nickname, please choose another one");
        };
      };
      case null {};
    };

    // Remove old nickname mapping if it exists
    switch (principalMap.get(playerNicknames, caller)) {
      case (?oldNickname) {
        if (oldNickname != trimmedNickname) {
          nicknames := textMap.delete(nicknames, oldNickname);
        };
      };
      case null {};
    };

    // Update nickname mappings
    nicknames := textMap.put(nicknames, trimmedNickname, caller);
    playerNicknames := principalMap.put(playerNicknames, caller, trimmedNickname);
  };

  public shared ({ caller }) func registerNickname(nickname : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only authenticated users can register nicknames");
    };

    let trimmedNickname = Text.trim(nickname, #char ' ');
    if (trimmedNickname.size() == 0) {
      Debug.trap("Nickname cannot be empty");
    };

    switch (textMap.get(nicknames, trimmedNickname)) {
      case (?existing) {
        if (Principal.equal(existing, caller)) { return } else {
          Debug.trap("An Internet Identity already uses this nickname, please choose another one");
        };
      };
      case null {
        nicknames := textMap.put(nicknames, trimmedNickname, caller);
        playerNicknames := principalMap.put(playerNicknames, caller, trimmedNickname);
      };
    };
  };

  public shared ({ caller }) func submitScore(score : Nat) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only authenticated users can submit scores");
    };

    switch (principalMap.get(playerNicknames, caller)) {
      case null {
        Debug.trap("User must register a nickname first");
      };
      case (?_) {
        let timestamp = Time.now();
        await checkAndResetWeeklyLeaderboard();

        // Retrieve current player scores, defaulting if not found
        let currentScores = switch (principalMap.get(playerScores, caller)) {
          case null {
            {
              highScore = null;
            };
          };
          case (?existingScores) {
            existingScores;
          };
        };

        // Check if the new score is a personal best
        let isNewPersonalBest = switch (currentScores.highScore) {
          case null { true };
          case (?existingBest) { score > existingBest };
        };

        // Update all-time scores
        switch (principalMap.get(allTimeScores, caller)) {
          case null {
            allTimeScores := principalMap.put(allTimeScores, caller, score);
          };
          case (?existingScore) {
            if (score > existingScore) {
              allTimeScores := principalMap.put(allTimeScores, caller, score);
            };
          };
        };

        // Update weekly scores (always replace - weekly is separate from all-time)
        weeklyScores := principalMap.put(weeklyScores, caller, score);

        // Update high scores if it's a new personal best (all-time)
        if (isNewPersonalBest) {
          highScores := keepTopEntries(addScore(highScores, score, caller, timestamp), 20);
        };

        // Update weekly high scores (all scores considered for weekly)
        weeklyHighScores := keepTopEntries(addScore(weeklyHighScores, score, caller, timestamp), 20);

        // Update the player's personal best scores
        playerScores := principalMap.put(
          playerScores,
          caller,
          {
            highScore = if (isNewPersonalBest) { ?score } else {
              currentScores.highScore
            };
          },
        );

        score;
      };
    };
  };

  public query func getAllTimeHighScores() : async [Score] {
    let allTimeEntries = Iter.toArray(principalMap.entries(allTimeScores));
    let sortedEntries = Array.sort<(Principal, Nat)>(
      allTimeEntries,
      func(a, b) {
        if (a.1 > b.1) { #less } else if (a.1 < b.1) { #greater } else {
          #equal;
        };
      },
    );

    Array.map<(Principal, Nat), Score>(
      Array.take(sortedEntries, 20),
      func(entry) {
        let (principal, score) = entry;
        {
          principal;
          nickname = switch (principalMap.get(playerNicknames, principal)) {
            case null("");
            case (?name) name;
          };
          timestamp = 0;
          score;
        };
      },
    );
  };

  public query func getWeeklyHighScores() : async [Score] {
    let entries = Iter.toArray(natMap.entries(weeklyHighScores));
    let uniqueEntries = getUniqueLeaderboardEntries(entries);
    let sortedEntries = Array.sort<(Principal, Nat, Time.Time)>(
      uniqueEntries,
      func(a, b) {
        if (a.1 > b.1) { #less } else if (a.1 < b.1) { #greater } else {
          #equal;
        };
      },
    );

    Array.map<(Principal, Nat, Time.Time), Score>(
      Array.take(sortedEntries, 20),
      func(entry) {
        let (principal, score, timestamp) = entry;
        {
          principal;
          nickname = switch (principalMap.get(playerNicknames, principal)) {
            case null("");
            case (?name) name;
          };
          timestamp;
          score;
        };
      },
    );
  };

  func addScore(leaderboard : OrderedMap.Map<Nat, (Principal, Time.Time)>, score : Nat, principal : Principal, timestamp : Time.Time) : OrderedMap.Map<Nat, (Principal, Time.Time)> {
    var updatedLeaderboard = natMap.put(leaderboard, score, (principal, timestamp));
    if (natMap.size(updatedLeaderboard) > 20) {
      updatedLeaderboard := natMap.delete(updatedLeaderboard, findMinScore(updatedLeaderboard));
    };
    updatedLeaderboard;
  };

  func findMinScore(leaderboard : OrderedMap.Map<Nat, (Principal, Time.Time)>) : Nat {
    var minScore = 0;
    var first = true;
    for ((score, _) in natMap.entries(leaderboard)) {
      if (first or score < minScore) {
        minScore := score;
        first := false;
      };
    };
    minScore;
  };

  func keepTopEntries(leaderboard : OrderedMap.Map<Nat, (Principal, Time.Time)>, maxEntries : Nat) : OrderedMap.Map<Nat, (Principal, Time.Time)> {
    var updatedLeaderboard = leaderboard;
    if (natMap.size(updatedLeaderboard) > maxEntries) {
      updatedLeaderboard := natMap.delete(updatedLeaderboard, findMinScore(updatedLeaderboard));
    };
    updatedLeaderboard;
  };

  func getUniqueLeaderboardEntries(entries : [(Nat, (Principal, Time.Time))]) : [(Principal, Nat, Time.Time)] {
    var tempMap = principalMap.empty<(Principal, Nat, Time.Time)>();

    for ((score, (principal, timestamp)) in entries.vals()) {
      let existing = principalMap.get(tempMap, principal);
      switch (existing) {
        case null {
          tempMap := principalMap.put(tempMap, principal, (principal, score, timestamp));
        };
        case (?existingEntry) {
          if (score > existingEntry.1) {
            tempMap := principalMap.put(tempMap, principal, (principal, score, timestamp));
          };
        };
      };
    };

    Iter.toArray(principalMap.vals(tempMap));
  };

  // Weekly leaderboard reset logic
  func checkAndResetWeeklyLeaderboard() : async () {
    if (not leaderboardResetsEnabled) { return };
    let now = Time.now();
    let oneDay : Time.Time = 86_400_000_000_000;
    let weekDuration : Time.Time = 7 * oneDay;
    let sunday2300 : Time.Time = weekDuration - oneDay + 86_400_000_000_000 * 23;
    let lastResetThreshold = now - (now % weekDuration) + sunday2300;

    if (lastWeeklyReset < lastResetThreshold) {
      weeklyScores := principalMap.empty();
      weeklyHighScores := natMap.empty();
      lastWeeklyReset := now;
    };
  };

  public shared ({ caller }) func toggleWeeklyLeaderboardResets(enable : Bool) : async () {
    if (not (AccessControl.isAdmin(accessControlState, caller))) {
      Debug.trap("Unauthorized: Only admins can toggle weekly leaderboard resets");
    };
    leaderboardResetsEnabled := enable;
  };

  public query func getPlayerNickname(principal : Principal) : async ?Text {
    principalMap.get(playerNicknames, principal);
  };

  public query func isNicknameTaken(nickname : Text) : async Bool {
    switch (textMap.get(nicknames, nickname)) {
      case null { false };
      case (?_) { true };
    };
  };

  public query ({ caller }) func hasNickname() : async Bool {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only authenticated users can check nickname status");
    };

    switch (principalMap.get(playerNicknames, caller)) {
      case null { false };
      case (?_) { true };
    };
  };

  public query ({ caller }) func getMyNickname() : async ?Text {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only authenticated users can access their nickname");
    };

    principalMap.get(playerNicknames, caller);
  };

  public query ({ caller }) func getPersonalBest() : async ?Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only authenticated users can access their personal bests");
    };

    switch (principalMap.get(playerScores, caller)) {
      case null { null };
      case (?scores) { scores.highScore };
    };
  };

  public query ({ caller }) func getMyTotalScore() : async ?Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Debug.trap("Unauthorized: Only authenticated users can access their total score");
    };

    switch (principalMap.get(playerScores, caller)) {
      case null { null };
      case (?scores) { scores.highScore };
    };
  };

  public query ({ caller }) func isCallerAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };
};

