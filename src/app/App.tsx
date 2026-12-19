import { createBrowserRouter, RouterProvider } from 'react-router'
import { Listing } from '../screens/Listing/Listing'
import { Layout } from './Layout'
import { NotFound } from './NotFound'

const router = createBrowserRouter(
  [
    {
      element: <Layout />,
      children: [
        { index: true, element: <Listing /> },
        { path: '*', element: <NotFound /> },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
)

export const App = () => <RouterProvider router={router} />
