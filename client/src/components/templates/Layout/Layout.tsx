import { Fragment } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { CssBaseline } from "@mui/material";

import SW from '@/components/templates/load/SW';
import Notifier from '@/components/templates/load/Notifier';
import Footer from '@/components/templates/sections/Footer';
import Header from '@/components/templates/sections/Header';
import Background from '@/components/templates/load/Background';
import configuredAsyncComponentLoader from '@/utils/loader';

const Page = configuredAsyncComponentLoader(
  () => import('@/components/templates/sections/Page')
);

function Layout() {
  return (
    <Fragment>
      <CssBaseline />
      <Notifier />
      <SW />
      <BrowserRouter>
        <LayoutContent />
      </BrowserRouter>
    </Fragment>
  );
}

function LayoutContent() {
  const { pathname } = useLocation();
  const authPage = ['/login', '/signup', '/forgot-password', '/reset-password'].includes(pathname);
  if (authPage) return <Page />;
  return (
    <Fragment>
      <Background />
      <Header />
      <Page />
      <Footer />
    </Fragment>
  );
}

export default Layout;
