import { useGameStore } from "../store/gameStore";
const processIaResponse = () => {

    const { setDialog, setNewMaterial, setNewMaterialName, setNewAxeName, updatePlayerStats, updateTree, player, tree } = useGameStore();

    const processIaResponse = ({ response }: { response: any }) => {

        const { materialName, newAxeName, iaDialog, newMaterial, cutChain, increment, incrementAmount, incrementStat, findTree, treeName } = response;

        console.log(response);
        setDialog(iaDialog);
        if (newMaterial) {
            setNewMaterial(true);
            setNewMaterialName(materialName);
        }
        if (newAxeName) {
            setNewAxeName(newAxeName);
        }
        if (cutChain) {
            // Handle chain cutting - could trigger ending or new scene
            console.log('Chain cut! Player is free!');
            // You might want to set a new scene or trigger game completion
        }
        if (findTree && treeName) {
            // Handle tree finding - update tree with new name and double health
            const newTreeHealth = tree.health * 2;
            updateTree({ name: treeName, health: newTreeHealth });
            console.log(`Found new tree: ${treeName} with health: ${newTreeHealth}`);
        }
        if (increment && incrementAmount && incrementStat) {
            // Handle stat increment - add to existing value
            const currentStatValue = player[incrementStat];
            const newStatValue = currentStatValue + incrementAmount;
            const statUpdate = {};
            statUpdate[incrementStat] = newStatValue;
            updatePlayerStats(statUpdate);
            console.log(`Increased ${incrementStat} from ${currentStatValue} to ${newStatValue} (+${incrementAmount}) through activity!`);
        }
    }

    return { processIaResponse };
}

export default processIaResponse