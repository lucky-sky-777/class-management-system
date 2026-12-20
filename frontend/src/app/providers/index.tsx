import { RouterProvider } from 'react-router-dom';
import { router } from '../router';
import { AppBootstrap } from './AppBootstrap';
import { ToastContainer } from 'react-toastify';
import { SmoothScroll, ToastProvider } from '@/components/lg';

/**
 * Global application provider that wraps the app with various contexts (Router, Theme, etc.)
 */
export const AppProvider = () => {
    return (
        <SmoothScroll>
            <ToastProvider>
                <AppBootstrap>
                    <RouterProvider router={router} />
                    <ToastContainer />
                </AppBootstrap>
            </ToastProvider>
        </SmoothScroll>
    );
};
