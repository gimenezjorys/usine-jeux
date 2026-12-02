// Exercice 9, Roblox (client) : le clavier envoie des intentions. Le client ne calcule rien, il demande.
const ReplicatedStorage = game.GetService("ReplicatedStorage");
const UserInputService = game.GetService("UserInputService");

const canal = ReplicatedStorage.WaitForChild("Intention") as RemoteEvent;

UserInputService.InputBegan.Connect((entree, dejaPris) => {
  if (dejaPris) return; // la touche a servi à autre chose (une zone de texte, par exemple)
  if (entree.KeyCode === Enum.KeyCode.F) canal.FireServer({ type: "geste", objet: "hache" });
  if (entree.KeyCode === Enum.KeyCode.U) canal.FireServer({ type: "ameliorer", objet: "hache" });
  if (entree.KeyCode === Enum.KeyCode.V) canal.FireServer({ type: "vendreTout" });
});
