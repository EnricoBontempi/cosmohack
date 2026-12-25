/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as demo from "../demo.js";
import type * as discover from "../discover.js";
import type * as model_errors from "../model/errors.js";
import type * as model_matching from "../model/matching.js";
import type * as model_meeting from "../model/meeting.js";
import type * as model_photos from "../model/photos.js";
import type * as model_session from "../model/session.js";
import type * as model_validators from "../model/validators.js";
import type * as model_views from "../model/views.js";
import type * as profiles from "../profiles.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  demo: typeof demo;
  discover: typeof discover;
  "model/errors": typeof model_errors;
  "model/matching": typeof model_matching;
  "model/meeting": typeof model_meeting;
  "model/photos": typeof model_photos;
  "model/session": typeof model_session;
  "model/validators": typeof model_validators;
  "model/views": typeof model_views;
  profiles: typeof profiles;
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
