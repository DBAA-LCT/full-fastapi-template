import { createFileRoute } from "@tanstack/react-router"
import { Github, Linkedin, MapPin, Edit3 } from "lucide-react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import { ProfilesService, type ProfilePublic, type ProfileUpdate } from "@/client"
import useAuth from "@/hooks/useAuth"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Skeleton } from "@/components/ui/skeleton"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { type FormEvent } from "react"

export const Route = createFileRoute("/_layout/profile")({
  component: ProfilePage,
  head: () => ({
    meta: [{ title: "Profile - FastAPI Template" }],
  }),
})

function ProfilePage() {
  const { user: currentUser } = useAuth()
  const queryClient = useQueryClient()

  const { data: profile, isLoading } = useQuery<ProfilePublic | null>({
    queryKey: ["profile"],
    queryFn: () => ProfilesService.readProfileMe().then((r) => r as ProfilePublic).catch(() => null),
  })

  const updateMutation = useMutation({
    mutationFn: (data: ProfileUpdate) =>
      ProfilesService.updateProfileMe({ requestBody: data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["profile"] })
    },
  })

  if (!currentUser) return null

  const initials = (currentUser?.full_name || currentUser?.email || "U")
    .split(" ")
    .map((s) => s[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  const skills = profile?.skills
    ? profile.skills.split(",").map((s) => s.trim()).filter(Boolean)
    : []

  return (
    <div className="flex flex-col gap-8 max-w-4xl">
      {/* Hero Section */}
      <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-primary/10 via-primary/5 to-background p-8 md:p-12">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          <Avatar className="h-24 w-24 text-3xl">
            <AvatarFallback className="bg-primary/20 text-primary font-bold">
              {initials}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1 space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">
              {currentUser.full_name || currentUser.email}
            </h1>
            {profile?.title ? (
              <p className="text-xl text-muted-foreground">{profile.title}</p>
            ) : isLoading ? (
              <Skeleton className="h-7 w-48" />
            ) : null}

            <div className="flex flex-wrap items-center gap-4 pt-2">
              {profile?.location && (
                <span className="flex items-center gap-1 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  {profile.location}
                </span>
              )}
              {profile?.github_url && (
                <a
                  href={profile.github_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Github className="h-4 w-4" />
                  GitHub
                </a>
              )}
              {profile?.linkedin_url && (
                <a
                  href={profile.linkedin_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <Linkedin className="h-4 w-4" />
                  LinkedIn
                </a>
              )}
            </div>
          </div>

          <EditDialog
            profile={profile}
            isLoading={updateMutation.isPending}
            onSubmit={(data) => updateMutation.mutate(data)}
          />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* About Section */}
        <Card>
          <CardHeader>
            <CardTitle>About</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="space-y-2">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/2" />
              </div>
            ) : profile?.bio ? (
              <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                {profile.bio}
              </p>
            ) : (
              <p className="text-muted-foreground italic">
                No bio yet. Click edit to add one!
              </p>
            )}
          </CardContent>
        </Card>

        {/* Skills Section */}
        <Card>
          <CardHeader>
            <CardTitle>Skills</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex flex-wrap gap-2">
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-6 w-20" />
                <Skeleton className="h-6 w-14" />
              </div>
            ) : skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <Badge key={skill} variant="secondary">
                    {skill}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-muted-foreground italic">
                No skills added yet. Click edit to add some!
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function EditDialog({
  profile,
  isLoading,
  onSubmit,
}: {
  profile: ProfilePublic | null | undefined
  isLoading: boolean
  onSubmit: (data: ProfileUpdate) => void
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="shrink-0">
          <Edit3 className="h-4 w-4 mr-1" />
          Edit Profile
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Profile</DialogTitle>
        </DialogHeader>
        <form
          className="space-y-4"
          onSubmit={(e: FormEvent<HTMLFormElement>) => {
            e.preventDefault()
            const form = e.currentTarget
            const data: ProfileUpdate = {}
            const title = (form.elements.namedItem("title") as HTMLInputElement)?.value
            const location = (form.elements.namedItem("location") as HTMLInputElement)?.value
            const bio = (form.elements.namedItem("bio") as HTMLTextAreaElement)?.value
            const github = (form.elements.namedItem("github_url") as HTMLInputElement)?.value
            const linkedin = (form.elements.namedItem("linkedin_url") as HTMLInputElement)?.value
            const skills = (form.elements.namedItem("skills") as HTMLInputElement)?.value
            if (title) data.title = title
            data.location = location || ""
            data.bio = bio || ""
            data.github_url = github || ""
            data.linkedin_url = linkedin || ""
            data.skills = skills || ""
            data.avatar_url = ""
            onSubmit(data)
          }}
        >
          <div className="space-y-2">
            <Label htmlFor="title">Title</Label>
            <Input id="title" name="title" defaultValue={profile?.title ?? ""} placeholder="e.g. Full Stack Developer" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input id="location" name="location" defaultValue={profile?.location ?? ""} placeholder="e.g. Beijing, China" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="bio">Bio</Label>
            <Textarea id="bio" name="bio" defaultValue={profile?.bio ?? ""} placeholder="Tell something about yourself..." rows={4} />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="github_url">GitHub</Label>
              <Input id="github_url" name="github_url" defaultValue={profile?.github_url ?? ""} placeholder="https://github.com/..." />
            </div>
            <div className="space-y-2">
              <Label htmlFor="linkedin_url">LinkedIn</Label>
              <Input id="linkedin_url" name="linkedin_url" defaultValue={profile?.linkedin_url ?? ""} placeholder="https://linkedin.com/..." />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="skills">Skills (comma separated)</Label>
            <Input id="skills" name="skills" defaultValue={profile?.skills ?? ""} placeholder="React, Python, TypeScript, Docker" />
          </div>
          <Button type="submit" disabled={isLoading} className="w-full">
            {isLoading ? "Saving..." : "Save"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
