// The code of the Ember Oath tutorial, parts 6 and 7. It was built and run in Unity 6000.0.85f2 with kit 1.0.5; test it again after a change.
export const codeGame = `using RedMapleGS.TurnBased2DRPGKit.Battles;
using UnityEngine;
using UnityEngine.UIElements;

[RequireComponent(typeof(UIDocument), typeof(AudioSource))]
public sealed class MyGame : MonoBehaviour
{
    public ScenarioBattle battle;
    public AudioClip hit, critical, heal, fall;

    private VisualElement screen;
    private AudioSource sound;

    private void Awake()
    {
        sound = GetComponent<AudioSource>();
        battle.gameObject.SetActive(false); // no battle until a chapter begins
        battle.Happened += OnBattle;
        battle.Finished += OnFinished;
    }

    private void Start()
    {
        screen = GetComponent<UIDocument>().rootVisualElement;
        ShowMap("Ember Oath");
    }

    private void OnDestroy()
    {
        if (battle == null) return;
        battle.Happened -= OnBattle;
        battle.Finished -= OnFinished;
    }

    private void ShowMap(string heading)
    {
        screen.Clear();
        screen.style.display = DisplayStyle.Flex;
        screen.style.alignItems = Align.Center;
        screen.style.justifyContent = Justify.Center;
        var title = new Label(heading);
        title.style.color = Color.white;
        title.style.fontSize = 40;
        screen.Add(title);
        foreach (var chapter in Chapter.All)
            screen.Add(new Button(() => Begin(chapter)) { text = chapter.Title });
    }

    private void Begin(Chapter chapter)
    {
        screen.style.display = DisplayStyle.None;
        battle.gameSetId = "gs_ember_oath";
        battle.scenarioId = chapter.Scenario;
        battle.gameObject.SetActive(true); // the battle loads and starts
    }

    private void OnBattle(BattleEvent e)
    {
        if (!e.Shown) return; // the player skipped it
        switch (e.Kind)
        {
            case BattleEventKind.Hit: Play(e.Critical ? critical : hit); break;
            case BattleEventKind.Heal: Play(heal); break;
            case BattleEventKind.Defeated: Play(fall); break;
        }
    }

    private void OnFinished(bool won)
    {
        battle.gameObject.SetActive(false);
        ShowMap(won ? "Chapter complete" : "Try again");
    }

    private void Play(AudioClip clip)
    {
        if (clip != null) sound.PlayOneShot(clip);
    }
}`;
export const codeChapter = `public sealed class Chapter
{
    public string Title, Scenario; // Scenario: the ID in the game set

    public static readonly Chapter[] All =
    {
        new Chapter { Title = "The Border Bridge", Scenario = "scn_border_bridge" },
    };
}`;
export const codeSetup = `using RedMapleGS.TurnBased2DRPGKit.Battles;
using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.UIElements;

public static class MyGameSetup
{
    private const string KitScene = "Assets/RedMapleGS/TurnBased2DRPGKit/Samples/Scenes/Battle.unity";
    private const string MyScene = "Assets/MyGame/MyGame.unity";

    [MenuItem("My Game/Make scene")]
    public static void MakeScene()
    {
        var scene = EditorSceneManager.OpenScene(KitScene, OpenSceneMode.Single);
        var battle = Object.FindFirstObjectByType<ScenarioBattle>(FindObjectsInactive.Include);

        var game = new GameObject("My Game");
        var ui = game.AddComponent<UIDocument>();
        ui.panelSettings = battle.GetComponent<UIDocument>().panelSettings;
        ui.sortingOrder = 10; // over the battle
        game.AddComponent<AudioSource>();
        game.AddComponent<MyGame>().battle = battle;

        battle.gameObject.SetActive(false);
        EditorSceneManager.SaveScene(scene, MyScene);
        EditorBuildSettings.scenes = new[] { new EditorBuildSettingsScene(MyScene, true) };
    }
}`;
export const codeMapPicture = `using RedMapleGS.TurnBased2DRPGKit.Battles;
using UnityEngine;
using UnityEngine.UIElements;

/// Draws one painted picture behind the battle's tiles.
public sealed class MapPicture : MonoBehaviour
{
    public ScenarioBattle battle;
    public Texture2D picture;
    public StyleSheet look;
    public Vector2Int tiles = new Vector2Int(16, 9);  // the scenario's map
    public Vector2Int margin = new Vector2Int(4, 3);  // extra land painted around it

    private VisualElement land;

    private void LateUpdate()
    {
        if (!battle.isActiveAndEnabled) return;
        var root = battle.GetComponent<UIDocument>().rootVisualElement;
        var tile = root.Q("playtest-map")?.Q(className: "ce-pt-tile"); // the top left tile
        if (tile == null || !(tile.worldBound.width > 1f)) return;     // not laid out yet

        if (land == null || land.parent != root) // the kit clears its screen when a battle loads
        {
            land = new VisualElement { pickingMode = PickingMode.Ignore };
            land.style.position = Position.Absolute;
            land.style.backgroundImage = picture;
            root.Insert(0, land);
            if (!root.styleSheets.Contains(look)) root.styleSheets.Add(look);
            root.AddToClassList("my-map");
        }

        float size = tile.worldBound.width;
        Vector2 corner = tile.worldBound.position - root.worldBound.position;
        land.style.left = corner.x - margin.x * size;
        land.style.top = corner.y - margin.y * size;
        land.style.width = (tiles.x + 2 * margin.x) * size;
        land.style.height = (tiles.y + 2 * margin.y) * size;
    }
}`;
export const codeLook = `.my-map .ce-pt-stage { background-color: rgba(0, 0, 0, 0); }
.my-map .ce-pt-tile { border-color: rgba(8, 20, 16, 0.16); }
.my-map .ce-pt-tile--art { -unity-background-image-tint-color: rgba(255, 255, 255, 0); }`;
