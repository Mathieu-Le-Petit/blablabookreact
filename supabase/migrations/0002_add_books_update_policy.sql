create policy "Authenticated users can update books" on books
  for update using (auth.role() = 'authenticated');
