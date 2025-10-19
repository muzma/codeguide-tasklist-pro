-- Create tasks table with proper schema
create table "public"."tasks" (
    "id" uuid default gen_random_uuid() not null primary key,
    "user_id" text not null,
    "title" text not null,
    "description" text,
    "is_completed" boolean default false,
    "created_at" timestamp with time zone default timezone('utc'::text, now()),
    "updated_at" timestamp with time zone default timezone('utc'::text, now())
);

-- Enable Row Level Security on the tasks table
alter table "public"."tasks" enable row level security;

-- Create RLS policies to ensure users can only access their own tasks
-- Allow users to read their own tasks
create policy "Users can view their own tasks" 
on "public"."tasks" 
as permissive 
for select 
to public 
using ((requesting_user_id() = user_id));

-- Allow users to insert their own tasks
create policy "Users can insert their own tasks" 
on "public"."tasks" 
as permissive 
for insert 
to public 
with check ((requesting_user_id() = user_id));

-- Allow users to update their own tasks
create policy "Users can update their own tasks" 
on "public"."tasks" 
as permissive 
for update 
to public 
using ((requesting_user_id() = user_id))
with check ((requesting_user_id() = user_id));

-- Allow users to delete their own tasks
create policy "Users can delete their own tasks" 
on "public"."tasks" 
as permissive 
for delete 
to public 
using ((requesting_user_id() = user_id));

-- Grant necessary permissions
grant delete on table "public"."tasks" to "anon";
grant insert on table "public"."tasks" to "anon";
grant references on table "public"."tasks" to "anon";
grant select on table "public"."tasks" to "anon";
grant trigger on table "public"."tasks" to "anon";
grant truncate on table "public"."tasks" to "anon";
grant update on table "public"."tasks" to "anon";

grant delete on table "public"."tasks" to "authenticated";
grant insert on table "public"."tasks" to "authenticated";
grant references on table "public"."tasks" to "authenticated";
grant select on table "public"."tasks" to "authenticated";
grant trigger on table "public"."tasks" to "authenticated";
grant truncate on table "public"."tasks" to "authenticated";
grant update on table "public"."tasks" to "authenticated";

grant delete on table "public"."tasks" to "postgres";
grant insert on table "public"."tasks" to "postgres";
grant references on table "public"."tasks" to "postgres";
grant select on table "public"."tasks" to "postgres";
grant trigger on table "public"."tasks" to "postgres";
grant truncate on table "public"."tasks" to "postgres";
grant update on table "public"."tasks" to "postgres";

grant delete on table "public"."tasks" to "service_role";
grant insert on table "public"."tasks" to "service_role";
grant references on table "public"."tasks" to "service_role";
grant select on table "public"."tasks" to "service_role";
grant trigger on table "public"."tasks" to "service_role";
grant truncate on table "public"."tasks" to "service_role";
grant update on table "public"."tasks" to "service_role";

-- Create index for better performance
create index "tasks_user_id_idx" on "public"."tasks" using btree ("user_id");

-- Create trigger to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = timezone('utc'::text, now());
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER handle_updated_at
    BEFORE UPDATE ON public.tasks
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();