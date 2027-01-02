import { PlaybackCache, clampTick, tickAt, tickTime } from './playback-cache.js';
import { loopPlan, LoopBuild } from './loop-cache.js';
import { WorkerPreview } from './worker-preview.js';
import { driveBlend } from './preset-pairs.js';
import { valueAt } from './blend-keys.js';
import { automaticRate, frameClock } from './frames.js';

const $ = id => document.getElementById(id);
const MiB = 1024 ** 2;

// The transport and preset graph own one clock. A seek only runs for a
// short slice per display frame, so newer input can replace a long seek.
export function bindPlayback(editor) {
  const bar = $('motionTimeline'), slider = $('motionScrub'), field = $('previewTime');
  const menu = $('cacheMenu'), budget = $('cacheLimit'), state = $('cacheState');
  const reverse = $('reversePlay');
  const frame = $('frameNumber'), fps = $('previewFps');
  let clock, lastDelta=0;
  let cache, spec, target = null, direction = 1, live = '', start = 0, end = 0;
  let previousStatus, previousTick, enabled = true;
  let background, pendingUI=false, wasPlaying=false;
  let building=null, runTick=null, rate, suggestion;
  const buildButton=$('buildLoop'), progress=$('loopProgress');
  function resetWorker() {
    building=null;
    runTick=null;
    background?.dispose();
    background = new WorkerPreview(cache,$('solverMode').value,()=>draw(true),$('collisionMode').value);
  }
  const position = () => tickAt(editor.time, spec);
  const seconds = tick => tickTime(tick, spec).toFixed(3);
  const current = () => target ?? position();
  const active = () => $('enableRig').checked && !!cache.count;

  function refreshFrames() {
    if (!spec) return;
    const auto = automaticRate(editor.rig);
    const custom = editor.regions.frameRate;
    rate = custom || auto.fps;
    releaseIfChanged();
    clock = frameClock(spec, rate);
    fps.value = +rate.toFixed(4);
    frame.max = clock.end;
    frame.title = 'Frame 1 to ' + clock.end + ' · Frame 1 starts at 0 s';
    const source = custom ? 'Manual' : auto.source;
    fps.title = source + ' · Type a preview rate from 1 to 120 fps. Use Auto in the cache menu to reset.';
    $('fpsSource').textContent = source;
    $('autoFps').disabled = !custom;
    draw(true);
  }
  function stepFrame(direction) {
    if (spec) seek(clock.step(current(), direction));
  }

  function releaseIfChanged() {
    suggestion=null;
    const loop=cache.loop;
    if(loop && (loop.start!==start || loop.end!==end || loop.rate!==rate)) {
      cache.setLoop(null);
      resetWorker();
    }
  }
  function proposed() {
    if(!suggestion || suggestion.generation!==cache.generation) {
      suggestion={generation:cache.generation,plan:loopPlan(spec,start,end,rate,cache.slots)};
    }
    return suggestion.plan;
  }
  function blocked() {
    if(!active())return 'Enable physics and select a region or bind clothing.';
    if(!cache.limit)return 'Choose a cache memory limit first.';
    if(!proposed() || cache.lowMemory)return 'Increase the memory limit or shorten the loop.';
    if($('solverMode').value==='main')return 'Choose Auto or Worker to prepare a loop.';
    if(!background.window || typeof Worker==='undefined' || background.failure)
      return 'Background cache building is unavailable. Play to fill the cache normally.';
    if(live)return 'Scrub to a clean pose after a live edit or test.';
    return '';
  }
  function drawBuild() {
    const plan=cache.loop || proposed();
    const reason=blocked(), ready=cache.loop?.ready;
    const title=building ? 'Cancel' : ready ? 'Release loop' : cache.loop ? 'Resume build' : 'Build loop cache';
    if(buildButton.textContent!==title)buildButton.textContent=title;
    buildButton.disabled=!building && !ready && !!reason;
    buildButton.dataset.running=String(!!building);
    progress.hidden=!building;
    $('loopRate').textContent=plan ? Number((plan.rate/plan.every).toFixed(2))+' fps' : '';
    let note=reason;
    if(building) {
      const left=building.secondsLeft, percent=Math.floor(100*building.progress);
      progress.value=percent;
      note=percent+'% · '+(building.at<start ? 'Warming up' : 'Saving poses')+
        (left ? ' · about '+left+' s left' : '')+' · Esc to stop';
    } else if(ready)note=plan.ticks.length+' poses ready. Play or reverse to review.';
    else if(!reason) {
      note=(cache.loop ? cache.grid.size+' of ' : '')+plan.keys.size+' poses · '+
        (plan.keys.size*cache.frameBytes/MiB).toFixed(1)+' MiB';
      if(plan.every>1) note+=' · Every '+plan.every+' frames. Shorten the loop or raise the limit for smoother playback.';
      else note+=' · Keeps the playhead in place.';
    }
    if($('loopNote').textContent!==note)$('loopNote').textContent=note;
  }
  function stopBuild() {
    if(!building)return false;
    resetWorker();
    draw(true);
    return true;
  }
  buildButton.onclick=()=>{
    if(!spec || editor.busy || editor.baking || stopBuild())return;
    if(cache.loop?.ready) {
      suggestion=null;
      cache.setLoop(null);
      resetWorker();
      draw(true);
      return;
    }
    editor.presets.finishBlend();
    editor.view.finish();
    editor.setPlaying(false);
    cancel();
    cache.refresh();
    if(background.generation!==cache.generation)resetWorker();
    if(blocked())return draw(true);
    const plan=cache.loop || proposed();
    resetWorker();
    cache.setLoop(plan);
    building=new LoopBuild(cache,background,plan);
    draw(true);
  };
  function draw(force = false) {
    if (!spec) return;
    const tick = current();
    if (tick !== previousTick || force) {
      previousTick = tick;
      slider.value = tick;
      slider.setAttribute('aria-valuetext', seconds(tick) + ' seconds');
      if (document.activeElement !== field || force) field.value = seconds(tick);
      if (document.activeElement !== frame || force) frame.value = clock.frameAt(tick);
      $('prevFrame').disabled = tick <= 0;
      $('nextFrame').disabled = tick >= spec.ticks;
    }
    const ready = cache.bytes && active() ? cache.through / spec.ticks : 0;
    const status = !enabled ? 'Physics off' : !cache.count ? 'No weights' :
      building ? 'Building '+Math.floor(100*building.progress)+'%' :
      live === 'test' ? 'Live test' : live === 'edit' ? 'Live edit' :
      target !== null ? 'Seeking ' + Math.floor(100 * Math.min(1,Math.max(0,cache.cursor)/Math.max(1,target))) + '%' :
      cache.loop?.ready ? 'Loop ready' : cache.loop ? 'Loop paused' :
      !cache.limit ? 'Cache off' : !Number.isFinite(cache.stride) ? 'Replay' :
      ready === 1 ? 'Cached' : 'Cache ' + Math.floor(100 * ready) + '%';
    if (status !== previousStatus || force) {
      previousStatus = status;
      state.textContent = status;
      bar.dataset.mode = building ? 'building' : target !== null ? 'seeking' : ready === 1 ? 'ready' : 'normal';
    }
    slider.style.setProperty('--cached', ready * 100 + '%');
    bar.setAttribute('aria-busy', String(target !== null));
    reverse.setAttribute('aria-pressed', String(direction < 0 && editor.playing));
    reverse.title = direction < 0 && editor.playing ? 'Pause reverse playback' : 'Play in reverse';
    if ($('solverStatus').textContent!==background.status) $('solverStatus').textContent=background.status;
    const collision=background.collisionStatus;
    if ($('collisionStatus').textContent!==collision) $('collisionStatus').textContent=collision;
    $('collisionMode').disabled=$('solverMode').value==='main';
    if (menu.open || force) {
      drawBuild();
      $('cacheMemory').textContent = (cache.bytes / MiB).toFixed(1) + ' / ' + budget.value + ' MiB';
      $('cacheDetail').textContent = live ? 'Scrub to see the animation with your current settings.' :
        !active() ? 'Enable a painted region or bind loose fabric to cache motion.' :
        building ? 'Building the selected range in the background.' :
        cache.loop ? 'Loop frames have priority. Seeking between them can require simulation.' :
        cache.lowMemory ? 'Memory was low. Try a smaller limit or clear the cache.' :
        !Number.isFinite(cache.stride) ? 'No stored frames. Scrubbing replays from the start.' :
        cache.stride > 1 ? 'SoftLab replays gaps between saved poses to fit the memory limit.' :
        'Playback and scrubbing fill the cache automatically.';
      if (cache.viewWords && !live && active() && !cache.lowMemory)
        $('cacheDetail').textContent += ' Fast views reused ' + cache.metrics.displayHits.toLocaleString('en-US') + ' times this session.';
      $('rangeReadout').textContent = seconds(start) + ' – ' + seconds(end) + ' s';
      $('rangeIn').disabled = tick >= end;
      $('rangeOut').disabled = tick <= start;
      $('fullRange').disabled = !start && end === spec.ticks;
      $('clearCache').disabled = !cache.loop && !cache.bytes && target === null && !cache.lowMemory;
    }
  }
  function configureRange() {
    releaseIfChanged();
    slider.style.setProperty('--in', 100 * start / spec.ticks + '%');
    slider.style.setProperty('--out', 100 * end / spec.ticks + '%');
    bar.classList.toggle('subrange', start > 0 || end < spec.ticks);
    draw(true);
  }
  function restart(resetRange = false) {
    suggestion=null;
    const old = spec, oldMotion = cache.motion;
    cache.refresh();
    spec = cache.spec;
    cache.detach();
    enabled = $('enableRig').checked;
    live = '';
    target = null;
    direction = 1;
    pendingUI=false;
    resetWorker();
    menu.open = false;
    bar.hidden = !spec;
    $('rigStage').classList.toggle('hasTimeline', !!spec);
    if (!spec) return;
    if (resetRange || oldMotion !== cache.motion || old?.id !== spec.id) {
      start = 0;
      end = spec.ticks;
    }
    slider.max = spec.ticks;
    field.max = seconds(spec.ticks);
    $('previewEnd').textContent = '/ ' + spec.duration.toFixed(2) + ' s';
    refreshFrames();
    configureRange();
  }
  function attach() {
    cache = new PlaybackCache(editor.rig, +budget.value);
    cache.setViews($('viewCache').checked);
    restart(true);
  }
  function move(tick, fullUI = false) {
    const r = editor.rig;
    enabled = $('enableRig').checked;
    tick = clampTick(tick, spec);
    const here=position();
    let reached = tick;
    fullUI ||= pendingUI;
    if (background.generation!==cache.generation) resetWorker();
    if (enabled) {
      const ahead=editor.playing && direction>0 ? Math.min(end,tick+5) : tick;
      reached=background.move(tick,ahead,editor.time);
      if(reached===null) {
        target=tick;
        pendingUI=fullUI;
        draw();
        return;
      }
      if(reached===undefined) reached=cache.move(tick, editor.regions.surfaceStats?.panels>3000 ? 7 : 10);
    } else {
      cache.detach();
      driveBlend(editor.regions, cache.curve?.enabled ? valueAt(cache.curve, tick) : null);
      r.poseAt(tickTime(tick, spec));
      r.e.ch_follow();
      ++r.shapeVersion;
      editor.followedRig=r.shapeVersion;
    }
    if (editor.playing && !fullUI && here>=start && here<=end && reached>=start && reached<=end) {
      // Time-sliced seeks may first restore an earlier checkpoint. Count
      // timeline progress, never the number of internal solver iterations.
      lastDelta=reached-here;
      if(direction>0 && tick<here && reached===tick) lastDelta+=end-start;
      else if(direction<0 && tick>here && reached===tick) lastDelta-=end-start;
      else if(lastDelta*direction<0) lastDelta=0;
    }
    target = reached === tick ? null : tick;
    pendingUI=fullUI && target!==null;
    editor.time = tickTime(reached, spec);
    editor.view.dirty = true;
    if (fullUI) editor.showPhysics();
    else {
      if (editor.regions.animated) editor.presets.reflectTime();
      editor.timeline.position();
    }
    draw();
  }
  function seek(tick) {
    if (!spec || editor.baking || !Number.isFinite(tick)) return;
    stopBuild();
    runTick=null;
    editor.presets.finishBlend();
    editor.view.finish();
    editor.setPlaying(false);
    cache.refresh();
    spec = cache.spec;
    live = '';
    editor.acc = 0;
    // While a seek is running, coalesce drag events into one new goal
    // per display frame. Only the most recent pointer position matters.
    if (target !== null) {
      pendingUI=true;
      target = clampTick(tick, spec);
      editor.timeline.position();
      draw();
      return;
    }
    move(tick, true);
  }
  function step(delta) {
    if (!spec) return false;
    seek(current() + delta);
    return true;
  }
  // Pull and Nudge are temporary live forces. They must never overwrite
  // a checkpoint or follow the user into an exported animation.
  function interact() {
    if (!spec) return;
    stopBuild();
    cache.detach();
    direction = 1;
    target = null;
    background.dispose();
    pendingUI=false;
    live = 'test';
    draw();
  }
  function advance(steps) {
    if (!spec) return false;
    if (live === 'test') return false;
    const span = end - start;
    const here = position();
    // Keep elapsed transport time separate from the most recently shown
    // sample. Otherwise rounding each request would stall a low-rate loop.
    if(cache.loop?.ready && active() && !live) {
      let next=(runTick ?? here)+direction*steps;
      if(here<start || here>end) next=direction>0 ? start : end;
      else if(next>end) next=start+(next-end)%span;
      else if(next<start) next=end-(start-next)%span;
      runTick=next;
      const sample=cache.loop.sample(next,direction);
      if(sample!==here)move(sample);
      return true;
    }
    runTick=null;
    let next = here + direction * steps;
    if (here < start || here > end) {
      live = '';
      next = direction > 0 ? start : end;
    } else if (live === 'edit') {
      if (next < end) return false;
      // Start a clean pass immediately instead of replaying an entire
      // long clip to fill the last few ticks after an edit.
      live = '';
      next = start + ((next - end) % span);
    }
    // At 30 fps we can jump from tick 196 straight past a 198-tick end.
    // Finish the first pass before wrapping so the final poses are cached.
    if (direction > 0 && next > end) {
      const finish = active() && Number.isFinite(cache.stride) && cache.through < end && here < end;
      next = finish ? end : start + ((next - end) % span);
    }
    else if (direction < 0 && next < start) next = end - ((start - next) % span);
    move(Math.min(end, Math.max(start, next)));
    return true;
  }
  function pump() {
    lastDelta=0;
    if (!spec || editor.busy || $('bakeDialog').open) {
      stopBuild();
      if (background?.worker) background.dispose();
      return false;
    }
    // Rebuild after releasing the brush. Reposing a moving mesh between
    // dabs would slide the target out from under the pointer.
    const drag = editor.view.drag?.kind;
    if (['paint','erase','smooth','pin','unpin'].includes(drag)) return false;
    const edited = cache.refresh();
    if (edited) spec = cache.spec;
    const switched = enabled !== $('enableRig').checked;
    if (switched) enabled = $('enableRig').checked;
    if (edited || switched) {
      resetWorker();
      cache.detach();
      // Maintain live feedback while adjusting a moving clip. Starting
      // another pass, pausing or seeking rebuilds with the final settings.
      if (editor.playing && direction > 0 && target === null && !switched) live = 'edit';
      else {
        live = '';
        target ??= position();
      }
      draw();
    }
    if(building) {
      try {
        if(building.pump(editor.time)) {
          resetWorker();
          editor.notify('Loop ready. Press Play to review the cached frames.');
          draw(true);
        } else draw();
      } catch(error) {
        // A failed build cannot be resumed like a user pause. Release
        // the pinned slots and retain the preview's main-thread fallback.
        building=null;
        background.dispose();
        background.capture=null;
        cache.setLoop(null);
        draw(true);
        editor.notify('Cache build stopped. '+error.message);
      }
      return true;
    }
    if (live === 'edit' && !editor.playing) {
      live = '';
      target = position();
    }
    if (target === null) {
      if (live || !enabled) draw();
      return false;
    }
    move(target);
    return true;
  }
  function resume() {
    stopBuild();
    // A bake borrows the same WASM instance and leaves it at the base
    // pose. On close restore only the active motion's preview state.
    if (!spec) return;
    cache.refresh();
    spec = cache.spec;
    cache.detach();
    live = '';
    target ??= position();
    move(target, true);
  }
  function playing(on) {
    if(on)stopBuild();
    runTick=null;
    if (!on) {
      direction = 1;
      if(wasPlaying && background?.worker && !pendingUI) target=null;
    }
    wasPlaying=on;
    draw();
  }
  function cancel() {
    if(stopBuild())return true;
    if (target === null) return false;
    target = null;
    pendingUI=false;
    background.dispose();
    editor.setPlaying(false);
    editor.timeline.position();
    draw(true);
    return true;
  }

  slider.oninput = () => seek(+slider.value);
  frame.onfocus = fps.onfocus = () => editor.setPlaying(false);
  frame.onchange = () => {
    if (Number.isFinite(frame.valueAsNumber)) seek(clock.tickOf(frame.valueAsNumber));
    draw(true);
  };
  frame.onkeydown = fps.onkeydown = e => { if (e.key === 'Enter') e.currentTarget.blur(); };
  $('nextFrame').onclick = () => stepFrame(1);
  $('prevFrame').onclick = () => stepFrame(-1);
  fps.onchange = () => {
    const value = fps.valueAsNumber;
    if (value >= 1 && value <= 120) editor.regions.setFrameRate(value);
    else editor.notify('Enter a preview rate between 1 and 120 fps.');
    refreshFrames();
  };
  $('autoFps').onclick = () => { editor.regions.setFrameRate(0); refreshFrames(); };
  field.onfocus = () => editor.setPlaying(false);
  field.onchange = () => { seek(field.valueAsNumber * 120); draw(true); };
  field.onkeydown = event => { if (event.key === 'Enter') field.blur(); };
  $('stepBack').onclick = () => step(-1);
  reverse.onclick = () => {
    if (direction < 0 && editor.playing) return editor.setPlaying(false);
    editor.presets.finishBlend();
    editor.view.finish();
    if (live) seek(current());
    direction = -1;
    editor.setPlaying(true);
    draw();
  };
  menu.ontoggle = () => { if (menu.open) draw(true); };
  document.addEventListener('pointerdown', e => {
    if (menu.open && !menu.contains(e.target)) menu.open = false;
  });
  $('solverMode').onchange = $('collisionMode').onchange = () => {
    resetWorker();
    draw(true);
  };
  $('viewCache').onchange = () => {
    cache.setViews($('viewCache').checked);
    resetWorker();
    draw(true);
  };
  budget.onchange = () => {
    cache.setLimit(+budget.value);
    resetWorker();
    draw(true);
  };
  $('clearCache').onclick = () => {
    editor.setPlaying(false);
    cancel();
    cache.clear();
    resetWorker();
    draw(true);
  };
  $('rangeIn').onclick = () => { start = current(); configureRange(); };
  $('rangeOut').onclick = () => { end = current(); configureRange(); };
  $('fullRange').onclick = () => { start = 0; end = spec.ticks; configureRange(); };
  return { attach, restart, seek, step, stepFrame, refreshFrames, advance, interact, pump, playing, resume, cancel,
    benchmark(cold) {
      if(!spec || editor.busy || editor.baking) return;
      cancel();
      if(cold) cache.clear();
      seek(start);
      return [seconds(start),seconds(end)];
    },
    get loopStatus() {return cache?.loop?.ready ? Number((rate/cache.loop.every).toFixed(2))+' fps prepared loop' : 'Continuous';},
    get collisionStatus() {return background?.collisionStatus;},
    get solverStatus() {return background?.status;},
    get metrics() {return cache?.metrics;},
    get lastDelta() {return lastDelta;},
    liveAdvance(steps) {lastDelta=steps;},
    get coverage() { return spec && cache?.bytes ? Math.floor(100*cache.through/spec.ticks) : 0; },
    get target() { return target; },
    get time() { return target !== null ? tickTime(target, spec) : editor.time; },
  };
}
