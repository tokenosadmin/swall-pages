//import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useState } from "react";
import {
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Slide
  } from "@mui/material";
import { TransitionProps } from "@mui/material/transitions";
import React from "react";

  const Transition = React.forwardRef(function Transition(
    props: TransitionProps & {
      children: React.ReactElement<unknown>;
    },
    ref: React.Ref<unknown>,
  ) {
    return <Slide direction="up" ref={ref} {...props} />;
  });


const PWAProvider = (props: { children: React.ReactNode }) => {
    const [open, setOpen] = useState(true)
    const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
    const [showInstallButton, setShowInstallButton] = useState(false);

    useEffect(() => {
        // Listen for the 'beforeinstallprompt' event
        console.log('in promote handler')
        const handler = (e: any) => {
            console.log('in promote handler')
            e.preventDefault(); // Prevent the mini-infobar from appearing
            setDeferredPrompt(e); // Store the event for triggering later
            setShowInstallButton(true); // Show the install button in your UI
        };
    
        window.addEventListener('beforeinstallprompt', handler);
    
        // Cleanup the event listener when the component unmounts
        return () => {
          window.removeEventListener('beforeinstallprompt', handler);
        };
      }, []);
    
      const handleInstallClick = () => {
        if (deferredPrompt) {
          deferredPrompt.prompt(); // Show the install prompt
          deferredPrompt.userChoice.then((choiceResult: any) => {
            if (choiceResult.outcome === 'accepted') {
              console.log('User accepted the install prompt');
            } else {
              console.log('User dismissed the install prompt');
            }
            setDeferredPrompt(null); // Clear the deferred prompt
          });
        }
      };


    return (
        <>
            {/* <Dialog.Root defaultOpen={true} onOpenChange={setOpen} open={open}>
                <Dialog.Portal>
                    {/* <Dialog.Overlay className="fixed inset-0 bg-black/50 backdrop-blur-sm">
                    {props.children}
                    </Dialog.Overlay> */}
             {/*       <Dialog.Content className="shadow-2xl">
                        <Dialog.Title className="text-red-500 bg-slate-900">Install App</Dialog.Title>
                        <Dialog.Description className="bg-slate-900">
                            
                            Install the app to get the best experience
                        </Dialog.Description>
                        <button onClick={() => setOpen(false)}>Close</button>
                    </Dialog.Content>
                </Dialog.Portal>
            </Dialog.Root> */}
            {showInstallButton && <div>showInstallButton</div>}
            {showInstallButton && <Dialog
                fullScreen
                open={open}
                onClose={() => setOpen(false)}
                TransitionComponent={Transition}
            >
                <DialogTitle>Install App</DialogTitle>
                <DialogContent>
                    Install the app to get the best experience
                </DialogContent>
                <DialogActions> 
                    <Button onClick={handleInstallClick}>Install</Button> 
                </DialogActions>
            </Dialog>}
            {props.children}
        </>
    )
}

export default PWAProvider;