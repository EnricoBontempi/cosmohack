/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as bots from "../bots.js";
import type * as cleanup from "../cleanup.js";
import type * as crons from "../crons.js";
import type * as demo from "../demo.js";
import type * as discover from "../discover.js";
import type * as housing from "../housing.js";
import type * as housingSources from "../housingSources.js";
import type * as housingSync from "../housingSync.js";
import type * as live from "../live.js";
import type * as market from "../market.js";
import type * as marketAdmin from "../marketAdmin.js";
import type * as marketBots from "../marketBots.js";
import type * as marketChats from "../marketChats.js";
import type * as matches from "../matches.js";
import type * as messages from "../messages.js";
import type * as missions from "../missions.js";
import type * as model_access from "../model/access.js";
import type * as model_chat from "../model/chat.js";
import type * as model_codes from "../model/codes.js";
import type * as model_errors from "../model/errors.js";
import type * as model_groupPlans from "../model/groupPlans.js";
import type * as model_housing_access from "../model/housing/access.js";
import type * as model_housing_areas from "../model/housing/areas.js";
import type * as model_housing_groups from "../model/housing/groups.js";
import type * as model_housing_import from "../model/housing/import.js";
import type * as model_housing_lifecycle from "../model/housing/lifecycle.js";
import type * as model_housing_milanAreas from "../model/housing/milanAreas.js";
import type * as model_housing_providers_milanhousing from "../model/housing/providers/milanhousing.js";
import type * as model_housing_providers_milanolocare from "../model/housing/providers/milanolocare.js";
import type * as model_housing_providers_reader from "../model/housing/providers/reader.js";
import type * as model_housing_validators from "../model/housing/validators.js";
import type * as model_housing_views from "../model/housing/views.js";
import type * as model_live from "../model/live.js";
import type * as model_market from "../model/market.js";
import type * as model_marketChats from "../model/marketChats.js";
import type * as model_marketValidators from "../model/marketValidators.js";
import type * as model_marketViews from "../model/marketViews.js";
import type * as model_matching from "../model/matching.js";
import type * as model_meeting from "../model/meeting.js";
import type * as model_missions from "../model/missions.js";
import type * as model_photos from "../model/photos.js";
import type * as model_planViews from "../model/planViews.js";
import type * as model_plans from "../model/plans.js";
import type * as model_rounds from "../model/rounds.js";
import type * as model_session from "../model/session.js";
import type * as model_validators from "../model/validators.js";
import type * as model_views from "../model/views.js";
import type * as passport from "../passport.js";
import type * as planBots from "../planBots.js";
import type * as plans from "../plans.js";
import type * as profiles from "../profiles.js";
import type * as safety from "../safety.js";
import type * as wishes from "../wishes.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  bots: typeof bots;
  cleanup: typeof cleanup;
  crons: typeof crons;
  demo: typeof demo;
  discover: typeof discover;
  housing: typeof housing;
  housingSources: typeof housingSources;
  housingSync: typeof housingSync;
  live: typeof live;
  market: typeof market;
  marketAdmin: typeof marketAdmin;
  marketBots: typeof marketBots;
  marketChats: typeof marketChats;
  matches: typeof matches;
  messages: typeof messages;
  missions: typeof missions;
  "model/access": typeof model_access;
  "model/chat": typeof model_chat;
  "model/codes": typeof model_codes;
  "model/errors": typeof model_errors;
  "model/groupPlans": typeof model_groupPlans;
  "model/housing/access": typeof model_housing_access;
  "model/housing/areas": typeof model_housing_areas;
  "model/housing/groups": typeof model_housing_groups;
  "model/housing/import": typeof model_housing_import;
  "model/housing/lifecycle": typeof model_housing_lifecycle;
  "model/housing/milanAreas": typeof model_housing_milanAreas;
  "model/housing/providers/milanhousing": typeof model_housing_providers_milanhousing;
  "model/housing/providers/milanolocare": typeof model_housing_providers_milanolocare;
  "model/housing/providers/reader": typeof model_housing_providers_reader;
  "model/housing/validators": typeof model_housing_validators;
  "model/housing/views": typeof model_housing_views;
  "model/live": typeof model_live;
  "model/market": typeof model_market;
  "model/marketChats": typeof model_marketChats;
  "model/marketValidators": typeof model_marketValidators;
  "model/marketViews": typeof model_marketViews;
  "model/matching": typeof model_matching;
  "model/meeting": typeof model_meeting;
  "model/missions": typeof model_missions;
  "model/photos": typeof model_photos;
  "model/planViews": typeof model_planViews;
  "model/plans": typeof model_plans;
  "model/rounds": typeof model_rounds;
  "model/session": typeof model_session;
  "model/validators": typeof model_validators;
  "model/views": typeof model_views;
  passport: typeof passport;
  planBots: typeof planBots;
  plans: typeof plans;
  profiles: typeof profiles;
  safety: typeof safety;
  wishes: typeof wishes;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
