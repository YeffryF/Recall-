import { useEffect, useState } from "react";
import FolderCard from "../components/Foldercard/foldercard";
import { getFolders, deleteFolder } from "../api/folders";
import CreateFolder from "../components/CreateFolder/CreateFolder";

export default function FoldersPage() {
  const [folders, setFolders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadFolders() {
      try {
        const data = await getFolders();
        setFolders(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    }
    loadFolders();
  }, []);

  function handleCreated(folder) {
    setFolders((fol) => [...fol, folder]);
}

function handleUpdated(updatedFolder) { 
    setFolders((prev) => { 
      return prev.map((folder) => { 
        if (folder.id === updatedFolder.id) { 
        return { 
        ...folder, 
        name: updatedFolder.name 
        }; 
        } 
      
      return folder; 
      }); 
    }); 
} 

  async function handleDelete(id) {
    try {
      await deleteFolder(id);
      setFolders((prev) => prev.filter((f) => f.id !== id));
    } catch (err) {
      alert(`Could not delete folder: ${err.message}`);
    }
  }

  const filteredFolders = folders.filter((folder) =>
  folder.name.toLowerCase().includes(search.toLowerCase())
);


  if (isLoading) return <p>Loading folders...</p>;
  if (error) return <p>Error: {error}</p>;

  return (
    <section>
          <div className="content-wrapper">

        <input
          type="text"
          className="note-search"
          placeholder="Find folder"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <hr />

   {folders.length === 0 ? (
        <div className="content-wrapper">
          <p>No folders yet — create one to get started.</p>
        </div>
      ) : (
        <div className="folder-container content-wrapper">
          {filteredFolders.map((folder) => (
            <FolderCard
              key={folder.id}
              id={folder.id}
              name={folder.name}
              category="Folder"
              noteCount={folder.noteCount ?? 0}
              openedAgo="—"
              onDelete={handleDelete}
              onUpdated={handleUpdated}
            />
          ))}
        </div>
      )}

      <CreateFolder onCreated={handleCreated} />

    </section>
  );
}