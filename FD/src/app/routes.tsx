import { createBrowserRouter } from "react-router";
import { Layout } from "./components/Layout";
import { Dashboard } from "./components/Dashboard";
import { RegisterStudent } from "./components/RegisterStudent";
import { StartAttendance } from "./components/StartAttendance";
import { AttendanceRecords } from "./components/AttendanceRecords";
import { Reports } from "./components/Reports";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Dashboard },
      { path: "register", Component: RegisterStudent },
      { path: "attendance", Component: StartAttendance },
      { path: "records", Component: AttendanceRecords },
      { path: "reports", Component: Reports },
    ],
  },
]);
