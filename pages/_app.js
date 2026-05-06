import Layout from 'components/Layout'
import AuthContextProvider from 'contexts/AuthContext'
import { auth } from 'fire/client';
import { useEffect } from 'react';
import { useAuthState } from 'react-firebase-hooks/auth';
import '../styles/globals.css'

function MyApp({ Component, pageProps }) {
  const [user] = useAuthState(auth);

  useEffect(() => {
    if (typeof window !== 'undefined' && window.pendo) {
      window.pendo.initialize({
        visitor: {
          id: ''
        }
      });
    }
  }, []);

  return (
    <AuthContextProvider>
      <Layout {...pageProps} user={user}>
        <Component {...pageProps} user={user} />
      </Layout>
    </AuthContextProvider>
  )
}

export default MyApp
