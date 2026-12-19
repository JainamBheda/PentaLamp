import { createBrowserRouter, RouterProvider } from 'react-router'
import { Bag } from '../screens/Bag/Bag'
import { Coupons } from '../screens/Coupons/Coupons'
import { Listing } from '../screens/Listing/Listing'
import { CatalogueGate } from './CatalogueGate'
import { Layout } from './Layout'
import { NotFound } from './NotFound'

const router = createBrowserRouter(
  [
    {
      element: <Layout />,
      children: [
        { index: true, element: <Listing /> },
        {
          element: <CatalogueGate />,
          children: [
            { path: 'bag', element: <Bag /> },
            { path: 'coupons', element: <Coupons /> },
          ],
        },
        { path: '*', element: <NotFound /> },
      ],
    },
  ],
  { basename: import.meta.env.BASE_URL },
)

export const App = () => <RouterProvider router={router} />
