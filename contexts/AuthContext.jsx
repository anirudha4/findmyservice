import { CustomWidthHeightCenterContainer } from 'components/custom';
import { auth } from 'fire/client';
import { signOut } from 'firebase/auth';
import React, { useContext, useState, useEffect } from 'react'
import { useAuthState, useCreateUserWithEmailAndPassword, useSignInWithEmailAndPassword } from 'react-firebase-hooks/auth';
import { Oval } from 'react-loader-spinner';
import useSWR from 'swr';
import { fetchUser } from 'utils/fetcher';

const AuthContext = React.createContext({
    user: '',
    loading: false,
    error: null
});
export const useUser = () => useContext(AuthContext);
function AuthContextProvider({ children }) {
    const [user, userLoading] = useAuthState(auth);
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const [signInWithEmailAndPassword] = useSignInWithEmailAndPassword(auth);
    const [createUserWithEmailAndPassword] = useCreateUserWithEmailAndPassword(auth);
    const { data, error } = useSWR(user && [`/users/get-user`, user?.accessToken], fetchUser);
    const manualLogin = async (email, password) => {
        await signInWithEmailAndPassword(email, password);
    }
    const manualSignup = async (email, password) => {
        await createUserWithEmailAndPassword(email, password)
    }
    const logout = async () => {
        setLoading(true)
        if (typeof pendo !== 'undefined') {
            pendo.track("user_logged_out");
        }
        setCurrentUser(null);
        await signOut(auth);
        setLoading(false);
    };

    useEffect(() => {
        async function loadUser() {
            try {
                const data = await fetchUser(`/users/get-user`, user.accessToken)
                setCurrentUser(data);
                if(!userLoading) {
                    setLoading(false)
                }
            } catch (err) {
                setCurrentUser(null);
                if(!userLoading) {
                    setLoading(false)
                }
            } 
        }
        loadUser();
    }, [user, userLoading])
    useEffect(() => {
        if(data) {
            setCurrentUser(data);
        }
    }, [data])
    useEffect(() => {
        if (currentUser && typeof window !== 'undefined' && window.pendo) {
            window.pendo.identify({
                visitor: {
                    id: currentUser.uid || '',
                    email: currentUser.email || '',
                    full_name: [currentUser.firstName, currentUser.lastName].filter(Boolean).join(' ') || '',
                    is_seller: currentUser.isSeller || false,
                    is_admin: currentUser.isAdmin || false,
                    first_name: currentUser.firstName || '',
                    last_name: currentUser.lastName || '',
                    phone: currentUser.phone || '',
                    city: currentUser.city || '',
                    state: currentUser.state || '',
                    zip: currentUser.zip || '',
                    photo_url: currentUser.photoURL || ''
                }
            });
        }
    }, [currentUser])
    if (loading || userLoading) {
        return <CustomWidthHeightCenterContainer>
            <Oval
                ariaLabel="loading-indicator"
                height={100}
                width={100}
                strokeWidth={5}
                strokeWidthSecondary={1}
                color="black"
                secondaryColor="#fcfcfc"
            />
        </CustomWidthHeightCenterContainer>
    }
    return (
        <AuthContext.Provider value={{ user, manualLogin, manualSignup, logout, currentUser }}>
            {children}
        </AuthContext.Provider>
    )
}

export default AuthContextProvider