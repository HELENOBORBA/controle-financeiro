import React from "react";
import { Outlet } from "react-router-dom";

/** Root do app (RouterProvider renderiza páginas). */
export default function App(): React.ReactElement {
  return <Outlet />;
}