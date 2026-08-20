import Dashboard from './pages/Dashboard';
import Membership from './pages/Membership';
import Browse from './pages/Browse';
import VehicleDetails from './pages/VehicleDetails';
import MyVehicles from './pages/MyVehicles';
import Offers from './pages/Offers';
import Messages from './pages/Messages';
import Agreements from './pages/Agreements';
import AgreementDetails from './pages/AgreementDetails';
import MarketplaceMembership from './pages/MarketplaceMembership';
import TermsOfService from './pages/TermsOfService';
import MarketplaceBrowse from './pages/MarketplaceBrowse';
import MarketplaceVehicleDetails from './pages/MarketplaceVehicleDetails';
import SaleOffers from './pages/SaleOffers';
import SaleNegotiations from './pages/SaleNegotiations';
import SaleTransactions from './pages/SaleTransactions';
import SaleAgreements from './pages/SaleAgreements';
import SaleAgreementDetails from './pages/SaleAgreementDetails';
import MyListings from './pages/MyListings';
import AdminDashboard from './pages/AdminDashboard';
import AdminUsers from './pages/AdminUsers';
import AdminSettings from './pages/AdminSettings';
import AdminVehicleVerification from './pages/AdminVehicleVerification';
import AdminSupport from './pages/AdminSupport';
import AdminRefunds from './pages/AdminRefunds';
import Profile from './pages/Profile';
import AdminVehicleReportAnalysis from './pages/AdminVehicleReportAnalysis';
import AdminDisputes from './pages/AdminDisputes';
import AdminModeration from './pages/AdminModeration';
import AdminReports from './pages/AdminReports';
import Pricing from './pages/Pricing';
import SubscriptionSuccess from './pages/SubscriptionSuccess';
import CompareVehicles from './pages/CompareVehicles';
import NotificationSettings from './pages/NotificationSettings';
import ManageSubscription from './pages/ManageSubscription';
import AdminStripeSetup from './pages/AdminStripeSetup';
import SavedSearches from './pages/SavedSearches';
import AllMyListings from './pages/AllMyListings';
import Home from './pages/Home';
import AdminVehicleManagement from './pages/AdminVehicleManagement';
import FinancingTools from './pages/FinancingTools';
import AppointmentBooking from './pages/AppointmentBooking';
import Login from './pages/Login';
import Register from './pages/Register';
import About from './pages/About';
import FreeTrial from './pages/FreeTrial';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Favorites from './pages/Favorites';
import Recent from './pages/Recent';
import Notifications from './pages/Notifications';
import NotesOffers from './pages/NotesOffers';
import __Layout from './Layout.jsx';

export const PAGES = {
    "Dashboard": Dashboard,
    "Membership": Membership,
    "Browse": Browse,
    "VehicleDetails": VehicleDetails,
    "MyVehicles": MyVehicles,
    "Offers": Offers,
    "Messages": Messages,
    "Agreements": Agreements,
    "AgreementDetails": AgreementDetails,
    "MarketplaceMembership": MarketplaceMembership,
    "TermsOfService": TermsOfService,
    "MarketplaceBrowse": MarketplaceBrowse,
    "MarketplaceVehicleDetails": MarketplaceVehicleDetails,
    "SaleOffers": SaleOffers,
    "SaleNegotiations": SaleNegotiations,
    "SaleTransactions": SaleTransactions,
    "SaleAgreements": SaleAgreements,
    "SaleAgreementDetails": SaleAgreementDetails,
    "MyListings": MyListings,
    "AdminDashboard": AdminDashboard,
    "AdminUsers": AdminUsers,
    "AdminSettings": AdminSettings,
    "AdminVehicleVerification": AdminVehicleVerification,
    "AdminSupport": AdminSupport,
    "AdminRefunds": AdminRefunds,
    "Profile": Profile,
    "AdminVehicleReportAnalysis": AdminVehicleReportAnalysis,
    "AdminDisputes": AdminDisputes,
    "AdminModeration": AdminModeration,
    "AdminReports": AdminReports,
    "Pricing": Pricing,
    "SubscriptionSuccess": SubscriptionSuccess,
    "CompareVehicles": CompareVehicles,
    "NotificationSettings": NotificationSettings,
    "ManageSubscription": ManageSubscription,
    "AdminStripeSetup": AdminStripeSetup,
    "SavedSearches": SavedSearches,
    "AllMyListings": AllMyListings,
    "Home": Home,
    "About": About,
    "AdminVehicleManagement": AdminVehicleManagement,
    "FinancingTools": FinancingTools,
    "AppointmentBooking": AppointmentBooking,
    "Login": Login,
    "Register": Register,
    "FreeTrial": FreeTrial,
    "ForgotPassword": ForgotPassword,
    "ResetPassword": ResetPassword,
    "Favorites": Favorites,
    "Recent": Recent,
    "Notifications": Notifications,
    "NotesOffers": NotesOffers,
};

export const pagesConfig = {
    mainPage: "Home",
    Pages: PAGES,
    Layout: __Layout,
};