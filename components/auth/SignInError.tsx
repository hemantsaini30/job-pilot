type Props = {
  searchParams: PageProps<"/login">["searchParams"];
};

export async function SignInError({ searchParams }: Props) {
  const { error } = await searchParams;

  if (!error) return null;

  return (
    <p
      role="alert"
      className="w-full rounded-md bg-surface-secondary px-4 py-3 text-center text-sm text-error"
    >
      Sign-in did not complete. Please try again.
    </p>
  );
}
