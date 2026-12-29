import { Route, Routes } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Layout from './components/Layout.jsx';
import EmployeeForm from './pages/employees/EmployeeForm.jsx';
import EmployeeSearch from './pages/employees/EmployeeSearch.jsx';
import Home from './pages/Home.jsx';
import Login from './pages/Login.jsx';
import Autocomplete from './pages/more/Autocomplete.jsx';
import Collapsible from './pages/more/Collapsible.jsx';
import CssProperties from './pages/more/CssProperties.jsx';
import Iframes from './pages/more/Iframes.jsx';
import Images from './pages/more/Images.jsx';
import Links from './pages/more/Links.jsx';
import MenuPage from './pages/more/MenuPage.jsx';
import MultipleTabs from './pages/more/MultipleTabs.jsx';
import Popups from './pages/more/Popups.jsx';
import Slider from './pages/more/Slider.jsx';
import Tooltips from './pages/more/Tooltips.jsx';

export default function App() {
  const { user } = useAuth();
  if (user === undefined) return <p className="loading">Loading...</p>;
  // The address does not change, so after the login the user sees the page that was asked for
  if (user === null) return <Login />;

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="employees" element={<EmployeeSearch />} />
        {/* The key makes React start with a new form when the employee changes */}
        <Route path="employees/new" element={<EmployeeForm key="new" />} />
        <Route path="employees/:id/edit" element={<EmployeeForm key="edit" />} />
        <Route path="more/tabs" element={<MultipleTabs />} />
        <Route path="more/menu" element={<MenuPage />} />
        <Route path="more/autocomplete" element={<Autocomplete />} />
        <Route path="more/collapsible" element={<Collapsible />} />
        <Route path="more/images" element={<Images />} />
        <Route path="more/slider" element={<Slider />} />
        <Route path="more/tooltips" element={<Tooltips />} />
        <Route path="more/popups" element={<Popups />} />
        <Route path="more/links" element={<Links />} />
        <Route path="more/css-properties" element={<CssProperties />} />
        <Route path="more/iframes" element={<Iframes />} />
        <Route path="*" element={<h1>Page not found</h1>} />
      </Route>
    </Routes>
  );
}
