create table roommate_ads (
  id uuid default gen_random_uuid() primary key,
  
  user_id uuid references auth.users(id) on delete cascade,

  title text not null,

  location jsonb,
  photos text[],

  ad_type text,
  gender_preference text,
  age_group text,
  occupation text,
  work_schedule text,
  lifestyle text,
  smoking text,
  drinking text,
  diet text,
  pets text,
  guests text,
  cleanliness text,
  social_vibe text,
  budget text,
  move_in text,
  stay_duration text,
  room_type text,

  amenities text[],

  created_at timestamp with time zone default now()
);