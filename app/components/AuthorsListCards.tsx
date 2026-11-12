interface Authors { 
    id: string,
    name: string,
    email: string,
    bio: string
}

export default function AuthorCard({ id, name, email, bio}: Authors) { 
    return (
      <div
        className="flex flex-col items-center gap-4 rounded-xl border p-4 shadow-sm"
        key={id}
      >
        <div className="flex flex-row">
          <section>
            <h3 className="text-xl font-semibold">{name}</h3>
            <h4 className="text-lg font-semibold">{email}</h4>
          </section>
        </div>
        <section className="flex flex-row items-center gap-2">
          <p>{bio}</p>
        </section>
      </div>
    );
}