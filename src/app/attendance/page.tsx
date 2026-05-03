"use client";

import dynamic from "next/dynamic";

const AttendanceComponent = dynamic(
  () => import("./AttendanceComponent"),
  { ssr: false }
);

export default function AttendancePage() {
  return <AttendanceComponent />;
}
