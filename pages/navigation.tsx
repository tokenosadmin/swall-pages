import { useEffect } from 'react'
import { useRouter } from 'next/router'
import moment from "moment-timezone"; 
 
export default function Navigation() {
  const router = useRouter()
 
//   useEffect(() => {
//     router.beforePopState(({ url, as, options }) => {
//       // I only want to allow these two routes!
//       if (as !== '/' && as !== '/other') {
//         // Have SSR render bad routes as a 404.
//         window.location.href = as
//         return false
//       }
 
//       return true
//     })
//   }, [router])

useEffect(() => {
    //console.log('Initial history.state', history.state);
    history.replaceState({page: 1}, document.title, window.location.pathname + "#!/stealingyourhistory");
    history.pushState({page: 2}, document.title, window.location.pathname);

   //console.log('History stack:', history.state);
   // history.pushState({ page: 1 }, "title 1", "?page=1");
    //console.log('history ', JSON.stringify(history));
    const handlePopState = () => {
        //alert('handlePopState' + JSON.stringify(history.state));
        // console.log("Popstate event triggered");
         console.log('Current history', JSON.stringify(history.state));
        // console.log('Current window.location.hash', window.location.hash);
        
        //window.localStorage.setItem('test', 'test' + new Date().toISOString());
        alert('block popstate')
        if (window.location.hash === "#!/stealingyourhistory") {
            history.pushState({page: 1}, document.title, window.location.pathname);
            setTimeout(() => {
                history.replaceState({page: 2}, document.title, window.location.pathname + "#!/stealingyourhistory");
                //window.location.reload();
            }, 0);
        }
    };

    window.addEventListener('popstate', handlePopState);

    return () => {
        window.removeEventListener('popstate', handlePopState);
    };
}, []);
 
  return <p>Welcome to the page</p>
}