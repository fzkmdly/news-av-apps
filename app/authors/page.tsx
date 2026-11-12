"use client"

import { useEffect, useState } from "react";
import AuthorCard from "../components/AuthorsListCards";

export default function Authors() { 
    const [user, setUser] = useState<[]>([])
    const [load, setLoad] = useState<boolean>(true);

    useEffect(() => { 
        fetch("/api/database/authors")
          .then((res) => res.json())
          .then((u) => {
            setUser(u);
          })
          .catch((err) => console.error(err))
          .finally(() => setLoad(false))
    }, [])

    if (load) { 
        return <p className="text-center text-gray-100 py-8">Loading...</p>
    }

    return (
        <div>
            {user.map((u) => (
                <AuthorCard
                    key={u.id}
                    id={u.id}
                    name={u.name}
                    email={u.email}
                    bio={u.bio}
                />
            ))}
        </div>
    )
}