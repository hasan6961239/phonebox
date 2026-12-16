package net.oxog.phonebox.deskpanel

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test
import org.junit.runner.RunWith
import org.robolectric.RobolectricTestRunner
import org.robolectric.annotation.Config

/** Plan v2 "Prompts over other apps": only a prompt that was not open when the panel went behind brings it forward. */
@RunWith(RobolectricTestRunner::class)
@Config(sdk = [34])
class ApprovalWatchTest {
    @Test
    fun aNewPromptBringsThePanelForwardOnce() {
        var answers = listOf(setOf("a"), setOf("a"), setOf("a", "b"), setOf("a", "b"), setOf("b"))
        var fronts = 0
        val watch = ApprovalWatch(fetchIds = { answers.first().also { answers = answers.drop(1) } }, bringToFront = { fronts++ })
        repeat(5) { watch.poll() }
        assertEquals(1, fronts)
    }

    @Test
    fun anUnreachableComputerIsNotANewPrompt() {
        var answers = listOf<Set<String>?>(setOf("a"), null, setOf("a"))
        var fronts = 0
        val watch = ApprovalWatch(fetchIds = { answers.first().also { answers = answers.drop(1) } }, bringToFront = { fronts++ })
        repeat(3) { watch.poll() }
        assertEquals(0, fronts)
    }

    @Test
    fun theIdsAreReadFromTheAgentsAnswer() {
        assertEquals(setOf("p1", "p2"), ApprovalWatch.idsOf("""{"now":1,"items":[{"id":"p1"},{"id":"p2","tool":"x"}]}"""))
        assertEquals(emptySet<String>(), ApprovalWatch.idsOf("""{"items":[]}"""))
        assertNull(ApprovalWatch.idsOf("not json"))
    }
}
