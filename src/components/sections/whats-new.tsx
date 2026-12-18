import type { ReactNode } from "react";
import { Transcript } from "@/components/code";
import { Section } from "@/components/layout/section";
import { C, RuledList, TextLink } from "@/components/ui";
import { SITE } from "@/lib/site";

// Everything on this page is taken from the 5.0.0 and 5.0.1 sections of the
// gem's CHANGELOG.md. Every transcript is what alock 5.0.1 printed in a
// throwaway repository, with the host and paths made fictional; the AMBIGUOUS
// one is from 5.0.0, and 5.0.1 prints it the same.

// 5.0.1 changes what three commands do, and what two more print.
const PATCH_COMMANDS = [
  {
    term: "A bare renew that renews nothing exits 1.",
    detail: (
      <>
        It answered <C>Renewed 0 lock(s).</C> and exited 0, so an agent whose <C>renew</C> reached another store
        believed its locks safe while they lapsed. It now answers <C>NOT LOCKED</C> on STDERR, with a <C>HINT</C>{" "}
        naming the two likely causes: the wrong store, or locks that already lapsed. <C>renew &lt;scope&gt;</C> is
        unchanged.
      </>
    ),
  },
  {
    term: "show reads the store this checkout recorded.",
    detail: (
      <>
        <C>show repos</C> and <C>show repo</C> read <C>-u</C>, then <C>AGENT_LOCK_REDIS_URL</C>, then the Redis this
        checkout&rsquo;s locks are in, as every other command does. In a checkout bound to the file store, with no Redis
        named, they exit 2 with <C>HINT: run &apos;alock list&apos;</C>. Outside a checkout, or in one where no lock was
        ever taken, they search <C>REDIS_URL</C> and the local Redis as before, and still write no backend marker.
      </>
    ),
  },
  {
    term: "list keeps its notice off STDOUT.",
    detail: (
      <>
        Its <C>file store:</C> notice, that <C>show</C> reads Redis and not these locks, now goes to STDERR beside
        the <C>store:</C> line, so what <C>list</C> prints to STDOUT is the table alone, from its top border.{" "}
        <C>--json</C> and <C>No locks held.</C> are unchanged.
      </>
    ),
  },
] as const;

const PATCH_OUTPUT = [
  {
    term: "release-all says where to thaw.",
    detail: (
      <>
        For a lock it released but could not thaw, it names the checkout, and the host when that is another machine,
        with a <C>cd &lt;checkout&gt; &amp;&amp; chflags nouchg</C> that names each file. Never <C>-R</C>, which would
        also clear files other <C>--enforce</C> locks still list as frozen. Past 200 files the command is one block to
        paste whole: <C>xargs chflags nouchg &lt;&lt;&apos;PATHS&apos;</C>, one quoted file per line, then{" "}
        <C>PATHS</C>.
      </>
    ),
  },
  {
    term: "Counts agree with their nouns.",
    detail: (
      <>
        <C>Renewed 1 lock.</C>, <C>Released 1 lock.</C> and <C>could not thaw 1 file</C>, where 5.0.0 said{" "}
        <C>lock(s)</C> and <C>file(s)</C>. <C>show repos</C> says one key under the old prefix &ldquo;is&rdquo; not
        read, not &ldquo;are&rdquo;.
      </>
    ),
  },
  {
    term: "The library stops writing to STDERR.",
    detail: (
      <>
        <C>release_all</C> returns what it could not thaw in <C>Manager::Result#unthawed</C> and{" "}
        <C>#warnings</C>, where a Ruby caller can read it, instead of writing it to STDERR, where <C>$VERBOSE = nil</C>{" "}
        silenced it. The CLI prints the same lines.
      </>
    ),
  },
] as const;

const SCRIPT_CHANGES = [
  {
    title: "A bare alock renew can exit 1.",
    detail: (
      <>
        A heartbeat loop, or anything under <C>set -e</C>, that runs <C>alock renew</C> while it may hold nothing now
        stops there. Renew by scope, or add <C>|| true</C> where holding nothing is fine. From Ruby,{" "}
        <C>Facade#renew</C> with no scope returns <C>:none_held</C> (<C>code</C> 1); it does not raise.
      </>
    ),
  },
  {
    title: "alock list's STDOUT is the table alone.",
    detail: (
      <>
        A script that captured it and skipped the notice line now gets the top border first. One that read the notice
        finds it on STDERR.
      </>
    ),
  },
  {
    title: "show's file-store hint is on STDERR.",
    detail: (
      <>
        A Redis named with <C>-u</C> in a checkout bound to the file store holds none of its locks, and <C>show</C>{" "}
        now says so on STDERR, with rows as well as without. It used to append that line to STDOUT, and only when the
        table was empty.
      </>
    ),
  },
  {
    title: "Manager::Result has one more member.",
    detail: (
      <>
        <C>unthawed</C> is an optional keyword, <C>[]</C> by default, so <C>#to_h</C> has one more key and a positional
        match such as <C>in [status, records, message]</C> one more element. Code that matches a <C>Result</C> by
        position must add it.
      </>
    ),
  },
] as const;

const RENEW_NOTHING = `$ AGENT_ID=backend-builder alock renew
NOT LOCKED: backend-builder holds no lock in the store /Users/turing/shop/.git/agent-locks, so nothing was renewed
HINT: wrong store? Pass the -u or -s your locks were taken with, or set AGENT_LOCK_REDIS_URL. Right store? Then they lapsed: acquire them again
$ echo $?
1`;

const FILE_STORE = `# in a checkout whose locks are in the file store
$ alock show repos
ERROR: alock: this checkout's locks are in the file store, and \`show\` reads only Redis; pass -u to read a Redis by name
HINT: run 'alock list'
$ alock show repos -u redis://redis.internal:6379/0 > /dev/null
This checkout's locks are in the file store. \`alock list\` prints them.
$ alock list > /dev/null
store: /Users/turing/shop/.git/agent-locks
file store: alock show reads Redis, not these locks`;

const UNTHAWED = `$ AGENT_ID=backend-builder alock release-all
github.com/acme/shop (file store)
  RELEASED lib/billing/**  branch main on turing-laptop
Released 1 lock.
released lib/billing/**, but could not thaw 2 files in /Users/turing/shop: clear them with \`cd /Users/turing/shop && chflags nouchg lib/billing/invoice.rb lib/billing/tax.rb\``;

const LOCKS = [
  {
    term: "Every lock expires.",
    detail: (
      <>
        Four hours after its holder last touched it, by default, on every machine and in both stores. Claiming it
        again, <C>note</C> and the new <C>renew</C> start the clock over; <C>--ttl</C>, <C>AGENT_LOCK_TTL_SECONDS</C>{" "}
        or <C>agent_lock.ttl</C> in <C>.openlanes.yml</C> set another limit, at least a minute.
      </>
    ),
  },
  {
    term: "A holder is judged by its node.",
    detail: (
      <>
        A lock records its <C>machine</C> and <C>boot_session</C>, not just a host name. A reboot ends the locks its
        processes held; two machines with one host name no longer reap each other&rsquo;s locks; anything that cannot
        be read leaves the lock to its time limit.
      </>
    ),
  },
  {
    term: "A lock belongs to its directory.",
    detail: (
      <>
        <C>tree_id</C> is the kernel&rsquo;s boot id and the checkout root&rsquo;s device and inode. Containers that
        share one bind-mounted checkout see each other&rsquo;s locks; sibling containers that each clone into{" "}
        <C>/workspace</C> stay apart.
      </>
    ),
  },
] as const;

const REACH = [
  {
    term: "renew [scope]",
    detail: (
      <>
        <C>renew</C> starts the clock over on one of your locks, or on all of them. It answers <C>NOT LOCKED</C> for a
        scope you never took, and since 5.0.1 a bare <C>renew</C> that renews nothing exits 1 too.
      </>
    ),
  },
  {
    term: "break and release --branch",
    detail: (
      <>
        Both reach a lock on another branch. When several branches hold the path, they answer <C>AMBIGUOUS</C> and
        list the command that picks each one.
      </>
    ),
  },
  {
    term: "Windows",
    detail: (
      <>
        Joins macOS and Linux, through Win32 calls rather than <C>ps</C>. <C>--enforce</C> stays macOS-only, and is
        refused where the checkout&rsquo;s boot id or inode cannot be read.
      </>
    ),
  },
] as const;

const RENEW = `$ alock renew
RENEWED lib/billing/**  (expires 2026-12-18T21:58:44Z, 4h after a touch)
Renewed 1 lock.
$ alock renew "docs/**"
NOT LOCKED docs/**, take the lock before renewing it`;

const AMBIGUOUS = `$ alock break "docs/**"
AMBIGUOUS: docs/** is locked on 2 branches; nothing to break until you name one
  docs/**  by writer-x  on branch feature-x (host turing-laptop)
    alock break 'docs/**' --branch feature-x
  docs/**  by writer-y  on branch feature-y (host turing-laptop)
    alock break 'docs/**' --branch feature-y`;

const UPGRADE = `# on every 4.x host, in every repository, until nothing is held
$ alock list

# then on every host that shares the Redis, together
$ gem install agent-lock
$ hash -r
$ alock version
5.0.1
$ alock skills install --overwrite

# a 4.x lock 5.0 cannot see is still yours to give back
$ alock release-all -n
acme/shop (v4)
  WOULD RELEASE lib/billing/**  branch main on turing-laptop
Would release 1 lock.`;

const STEPS = [
  {
    title: "Drain the 4.x locks first.",
    detail: (
      <>
        The Redis key label names the major version, <C>alock-v5-</C> now, so on a shared Redis a 5.0 host does not see
        a lock a 4.x host holds. Run <C>alock list</C> on the 4.x hosts until it shows nothing held, then upgrade every
        host that shares the Redis at once. On the file store a 4.x lock still blocks its own checkout, by path and
        host.
      </>
    ),
  },
  {
    title: "Thaw what 4.x froze.",
    detail: (
      <>
        5.0 never thaws files a 4.x <C>--enforce</C> lock froze, since nothing in that lock proves where they are.
        Release those locks with 4.0.0 before upgrading, or clear the files by hand. <C>release-all</C> names on STDERR
        each file it could not thaw, the checkout it is in, and the <C>chflags nouchg</C> that clears those files alone.
      </>
    ),
  },
  {
    title: "Drop the forever setting.",
    detail: (
      <>
        <C>AGENT_LOCK_TTL_SECONDS=0</C> used to mean no expiry, and is now an error, as is anything under a minute.
        Remove it to get the default, and have a session that holds one scope for hours run <C>alock renew</C> now and
        then.
      </>
    ),
  },
  {
    title: "Expect expired locks to go.",
    detail: (
      <>
        A lock past its limit is deleted, notes and all, as Redis deletes its key. Only a holder that provably died
        inside its limit leaves interrupted work behind. <C>AGENT_LOCK_STALE_MINUTES</C> now only decides when a quiet
        lock is tagged <C>STALE</C>; it no longer expires a lock held on another machine.
      </>
    ),
  },
  {
    title: "Replace the skill.",
    detail: (
      <>
        A copy installed from 4.x teaches the old rules, with no time limit and no <C>renew</C>.{" "}
        <C>alock skills install --overwrite</C> replaces it.
      </>
    ),
  },
  {
    title: "Check your scripts and your Ruby.",
    detail: (
      <>
        <C>--json</C> gains <C>ttl</C>, <C>machine</C>, <C>boot_session</C>, <C>tree_id</C> and <C>expires_at</C>.{" "}
        <C>Facade#break_lock</C> raises <C>Refused</C> on <C>:ambiguous</C>, and <C>Facade#renew</C> raises on{" "}
        <C>:not_found</C>. <C>Identity::SHELLS</C> and <C>ProcessInfo.ps</C> are gone: ask{" "}
        <C>Agent::Lock::Platform.current</C> instead. Then the things 5.0.1 changes for a script,{" "}
        <a href="#in-5-0-1" className="text-link">above</a>.
      </>
    ),
  },
] as const;

const FIXED = [
  {
    bug: "A machine with no ps, or BusyBox's ps on Alpine, reaped every lock.",
    fix: "A question the platform cannot answer now reads as cannot tell, never as gone.",
  },
  {
    bug: "Two machines with one host name reaped each other's locks.",
    fix: "Liveness goes by machine and boot session; a record with no host is no longer this machine's.",
  },
  {
    bug: "acquire took a second lock beside interrupted work typed in another case.",
    fix: "It answers INTERRUPTED WORK, naming the work.",
  },
  {
    bug: "release, break, note and resume missed a lock whose path became a directory, or stopped being one, after it was claimed.",
    fix: "They find it, as check always did, and claiming it again answers ALREADY YOURS, or INTERRUPTED WORK.",
  },
  {
    bug: "--dir on a path that does not exist raised a bare Errno::ENOENT.",
    fix: "It prints no such directory and exits 2.",
  },
] as const;

/** A numbered list of things to do, each a title and a line of detail. */
function Steps({
  items,
  testId,
  className = "",
}: {
  items: readonly { title: string; detail: ReactNode }[];
  testId: string;
  className?: string;
}) {
  return (
    <ol className={`mt-6 grid gap-5 ${className}`} data-testid={testId}>
      {items.map((step, index) => (
        <li key={step.title} className="grid grid-cols-[2rem_1fr] gap-x-3 border-t border-hairline pt-4">
          <span className="font-condensed text-title font-semibold leading-none text-brand">{index + 1}</span>
          <div>
            <p className="font-semibold">{step.title}</p>
            <p className="mt-1 text-note text-soft">{step.detail}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** What changed in agent-lock 5.0.0 and 5.0.1, how to upgrade, and where the full changelog is. */
export function WhatsNew() {
  return (
    <Section
      id="whats-new"
      title="What's new in 5.0"
      lede={
        <>
          <p>
            agent-lock 5.0.0 puts a time limit on every lock, judges a holder by the machine and boot it ran on, and
            runs on Windows. It is not backward compatible with 4.x: read the upgrade steps before you install it on a
            host that shares a Redis. 5.0.1, the current release, makes a bare <C>renew</C> that renews nothing exit 1,
            points <C>show</C> at the store a checkout recorded, and says where to thaw what <C>release-all</C> could
            not.
          </p>
          <p className="flex flex-wrap gap-x-7 gap-y-2">
            <TextLink prominent href={SITE.changelog} data-testid="whats-new-changelog">
              Read the full changelog
            </TextLink>
            <TextLink prominent href={SITE.release} data-testid="whats-new-release">
              Release {SITE.version} on GitHub
            </TextLink>
          </p>
        </>
      }
    >
      <h3 id="in-5-0-1" className="scroll-mt-24 text-title">
        New in 5.0.1
      </h3>
      <RuledList items={PATCH_COMMANDS} className="mt-6" />
      <RuledList items={PATCH_OUTPUT} className="mt-10" />

      <div className="mt-12 grid gap-x-12 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <h4 className="text-title">What a script can notice</h4>
          <Steps items={SCRIPT_CHANGES} testId="script-changes" />
        </div>
        {/* One above the other: the hints are too long to share a row. */}
        <div className="grid content-start gap-8 lg:col-span-7">
          <Transcript session={RENEW_NOTHING} title="Renewing nothing, in 5.0.1" />
          <Transcript session={FILE_STORE} title="show and list, in a file-store checkout" />
          <Transcript session={UNTHAWED} title="Released, but still frozen" />
        </div>
      </div>

      <p id="in-5-0-0" className="mt-16 scroll-mt-24 border-t border-hairline pt-8 text-soft">
        Everything below arrived in 5.0.0, the release that ended compatibility with 4.x.
      </p>
      <h3 className="mt-8 text-title">How a lock lives and ends</h3>
      <RuledList items={LOCKS} className="mt-6" />

      <h3 id="new-commands" className="mt-16 scroll-mt-24 text-title">
        New commands, and a new platform
      </h3>
      <RuledList items={REACH} className="mt-6" />
      {/* One above the other: the AMBIGUOUS lines are too long to share a row. */}
      <div className="mt-10 grid gap-8">
        <Transcript session={RENEW} title="Keep a lock alive" />
        <Transcript session={AMBIGUOUS} title="Two branches hold the path" />
      </div>
      <p className="mt-6 text-note text-soft">
        <C>release-all</C> now reaches every repository on a Redis, and every key format any version wrote, so a session
        gives back what it took anywhere. <C>-n</C> previews it.
      </p>

      <div className="mt-16 grid gap-x-12 gap-y-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <h3 id="upgrading" className="scroll-mt-24 text-title">
            Upgrading from 4.x
          </h3>
          <Steps items={STEPS} testId="upgrade-steps" />
        </div>
        <Transcript session={UPGRADE} title="The upgrade, host by host" className="self-start lg:col-span-6" />
      </div>

      <h3 id="bugs-fixed" className="mt-16 scroll-mt-24 text-title">
        Bugs fixed
      </h3>
      <ul className="mt-6 grid gap-4 text-note" data-testid="bugs-fixed">
        {FIXED.map((item) => (
          <li key={item.bug}>
            <span className="font-semibold">{item.bug}</span> <span className="text-soft">{item.fix}</span>
          </li>
        ))}
      </ul>
      <p className="mt-8 text-note text-soft">
        Every change, with the pull request behind it, is in the{" "}
        <TextLink href={SITE.changelog}>changelog</TextLink>.
      </p>
    </Section>
  );
}
