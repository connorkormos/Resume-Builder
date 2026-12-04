import { configureStore } from "@reduxjs/toolkit";

import resumeReducer from "./resumeSlice";
import userReducer from "./userSlice";

import undoable, { combineFilters, excludeAction } from "redux-undo";

// const composeEnhancers = window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ || compose;

export const store = configureStore({
   reducer: {
      resume: undoable(resumeReducer, {
         groupBy: action => action.meta?.historyGroup ?? null,
         filter: combineFilters(
            // Page assignments are derived layout, not an undoable user edit.
            action => action.meta?.source !== "pagination",
            excludeAction([
            // List actions to exclude from undo history here
            "resume/setActiveSectionId",
            "resume/setActiveSectionIds",
            "resume/toggleAllSectionIds",
            "resume/setActiveEditorId",
            "resume/setActiveEditorSelection",
            "resume/setResumePrintRef",
            ]),
         ),
      }),
      user: userReducer
   },
   // composeEnhancers,
   devTools: {
      maxAge: 25,
   }
});
