import { lazy, Suspense } from "react";
import { createBrowserRouter } from "react-router-dom";
import Loading from "../components/common/loading/Loading";
const Home = lazy(() => import("../pages/Home"));
const Apps = lazy(() => import("../pages/Apps"));
const WorkDetail = lazy(() => import("../pages/WorkDetail"));
const Main = lazy(() => import("../layouts/Main"));

const repoName = import.meta.env.VITE_REPO_NAME || "";

export const router = createBrowserRouter(
  [
    {
      path: `/`,
      element: (
        <Suspense fallback={<Loading />}>
          <Main />
        </Suspense>
      ),
      children: [
        {
          path: "/",
          element: <Home></Home>,
        },
        {
          path: "work/:slug",
          element: <WorkDetail />,
        },
        {
          path: "apps/*",
          element: <Apps />,
        },
      ],
    },
  ],
  { basename: `/${repoName}` }
);
