import {  useEffect, useState } from 'react'
import './popup.css'
import { grabCurrentTabUrl } from '../../shared/functions/grabCurrentTabUrl';
import { BackButton } from '../../shared/ui/BackButton';
import { NoteDetails, NotePopupList } from '../../modules/notes';


type PopupView =
  | { type: "list" }
  | { type: "details"; noteId: string };


export const Popup: React.FC = () => {
  const [currentUrl, setCurrentUrl] = useState<string | null>(null);
  const [view, setView] = useState<PopupView>({ type: "list" });

  useEffect(() => {
  grabCurrentTabUrl().then(url => setCurrentUrl(url));
  }, []); 

  const handleOpenDetails =(noteId:string)=>{
    setView({ type: "details", noteId });
  };

  const handleBackClick =()=>{
    setView({type:"list"});
  }
 

  return (
    <div className="w-[350px] p-4">
       {/* LIST VIEW */}
      {view.type === "list" && (
        <NotePopupList 
          pageURL={currentUrl??""} 
          onOpenDetails={handleOpenDetails}/>
      )}
        {/* DETAILS VIEW */}
      {view.type === "details" && (
        <div className="flex flex-col gap-3">
          <div className="flex justify-start items-center">
            <BackButton onClick={handleBackClick} />
          </div>
          
          <NoteDetails noteId={view.noteId} onDelete={handleBackClick} />
        </div>
      )}
    </div>
   
  )
}

