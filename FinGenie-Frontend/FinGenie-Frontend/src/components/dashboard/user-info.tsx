import { Card, CardContent, CardHeader, CardTitle } from "../ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { useAppContext } from "../../App";

export function UserInfo() {
  const { user } = useAppContext();
  return (
    <Card className="bg-black border-zinc-700 h-[150px]">
      <CardHeader className="pb-2">
        <CardTitle className="font-outfit font-medium text-lg text-zinc-100">
          Welcome back, {user.name.split(" ")[0]}!
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center space-x-4">
          <Avatar className="w-16 h-16 border-2">
            {/* <AvatarImage src={user.image} alt={user.name} /> */}
            <img
              src={user.picture}
              alt={user.name}
              className="h-full w-full object-cover"
            />
          </Avatar>

          <div>
            <h3 className="font-medium text-lg text-white">{user.name}</h3>
            <p className="text-sm text-zinc-400">{user.email}</p>
            <div className="flex items-center mt-1">
              <div className="h-2 w-2 rounded-full bg-green-400 mr-2"></div>
              <span className="text-xs text-zinc-300">Premium</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
