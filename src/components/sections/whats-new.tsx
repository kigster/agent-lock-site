import { Transcript } from "@/components/code";
import { Section } from "@/components/layout/section";
import { C, RuledList, TextLink } from "@/components/ui";
import { SITE } from "@/lib/site";

// Everything on this page is taken from the 5.0.0 section of the gem's
// CHANGELOG.md, and every transcript is what alock 5.0.0 printed.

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
        scope you never took.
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
RENEWED lib/billing/**  (expires 2026-12-16T21:10:06Z, 4h after a touch)
Renewed 1 lock(s).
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
5.0.0
$ alock skills install --overwrite

# a 4.x lock 5.0 cannot see is still yours to give back
$ alock release-all -n
acme/shop (v4)
  WOULD RELEASE lib/billing/**  branch main on turing-laptop
Would release 1 lock(s).`;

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
        Release those locks with 4.0.0 before upgrading, or clear the files with <C>chflags -R nouchg &lt;dir&gt;</C>.{" "}
        <C>release-all</C> names on STDERR any file it could not thaw.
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
        <C>Agent::Lock::Platform.current</C> instead.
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

/** What changed in agent-lock 5.0.0, how to upgrade, and where the full changelog is. */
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
            host that shares a Redis.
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
      <h3 className="text-title">How a lock lives and ends</h3>
      <RuledList items={LOCKS} className="mt-6" />

      <h3 className="mt-16 text-title">New commands, and a new platform</h3>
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
          <h3 className="text-title">Upgrading from 4.x</h3>
          <ol className="mt-6 grid gap-5" data-testid="upgrade-steps">
            {STEPS.map((step, index) => (
              <li key={step.title} className="grid grid-cols-[2rem_1fr] gap-x-3 border-t border-hairline pt-4">
                <span className="font-condensed text-title font-semibold leading-none text-brand">{index + 1}</span>
                <div>
                  <p className="font-semibold">{step.title}</p>
                  <p className="mt-1 text-note text-soft">{step.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <Transcript session={UPGRADE} title="The upgrade, host by host" className="self-start lg:col-span-6" />
      </div>

      <h3 className="mt-16 text-title">Bugs fixed</h3>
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
