import { Outlet, createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/orientation")({
  component: OrientationLayout,
});

function OrientationLayout() {
  return <Outlet />;
}