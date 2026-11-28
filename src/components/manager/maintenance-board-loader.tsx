"use client";

import dynamic from "next/dynamic";
import { WorkspaceSkeleton } from "./workspace-controls";

export const MaintenanceBoard = dynamic(() => import("./maintenance-board"), { loading: () => <WorkspaceSkeleton label="maintenance board" /> });
