import { LiveRelativeTime } from '@/components/explorer/LiveRelativeTime';
import { ChainAddressLink } from '@/components/explorer/address/ChainAddressLink';
import { BcHashLink, BcPanel, BcTableLink } from '@/components/explorer/BlockchairUi';
import { formatHeight } from '@/components/explorer/ExplorerUi';
import type { IndexedTransaction } from '@/lib/api/types';
import { formatAmountPair } from '@/lib/blockLabels';
import type { ChainId } from '@/lib/chainDisplay';
import { ellipsizeMiddle } from '@/lib/utils';

export function ChainTransactionsPanel({
  chainId,
  transactions,
}: {
  chainId: ChainId;
  transactions: IndexedTransaction[];
}) {
  const transfers = transactions.filter((tx) => !tx.isCoinbase && !tx.isCoinstake);

  return (
    <BcPanel title="Transactions" flush>
      {transfers.length === 0 ? (
        <p className="px-4 py-6 text-sm text-fg-muted">No recent transfers.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="bc-table">
            <thead>
              <tr>
                <th>Transaction</th>
                <th className="text-right">Amount</th>
                <th>From</th>
                <th>To</th>
                <th className="text-right">Fee</th>
                <th>Block</th>
                <th className="bc-col-age">Age</th>
              </tr>
            </thead>
            <tbody>
              {transfers.map((tx) => (
                <TransactionRow key={tx.txid} chainId={chainId} tx={tx} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </BcPanel>
  );
}

function TransactionRow({ chainId, tx }: { chainId: ChainId; tx: IndexedTransaction }) {
  const details = tx.details;
  const inputCount = details?.inputCount;
  const outputCount = details?.outputCount ?? tx.summary?.outputCount;
  const amount = details?.sent ?? tx.summary?.totalOutput;

  return (
    <tr>
      <td className="max-w-[14rem]">
        <BcHashLink href={`/${chainId}/tx/${tx.txid}`} value={ellipsizeMiddle(tx.txid, 18)} />
        {inputCount != null || outputCount != null ? (
          <div className="mt-1 text-xs text-fg-muted">
            {inputCount != null ? `${formatHeight(inputCount)} in` : null}
            {inputCount != null && outputCount != null ? ' · ' : null}
            {outputCount != null ? `${formatHeight(outputCount)} out` : null}
          </div>
        ) : null}
      </td>
      <td className="text-right font-medium tabular-nums">
        {amount ? formatAmountPair(amount) : '—'}
      </td>
      <td>
        <PartyCell chainId={chainId} address={details?.fromAddress} extra={details?.fromExtra ?? 0} />
      </td>
      <td>
        <PartyCell chainId={chainId} address={details?.toAddress} extra={details?.toExtra ?? 0} />
      </td>
      <td className="text-right tabular-nums text-fg-muted">
        {tx.summary?.fee ? formatAmountPair(tx.summary.fee) : '—'}
      </td>
      <td>
        <BcTableLink href={`/${chainId}/block/${tx.blockHeight}`} className="tabular-nums text-sm">
          {formatHeight(tx.blockHeight)}
        </BcTableLink>
      </td>
      <td className="bc-col-age text-fg-muted">
        <LiveRelativeTime time={tx.time} interval="minute" fixedWidth />
      </td>
    </tr>
  );
}

function PartyCell({
  chainId,
  address,
  extra,
}: {
  chainId: ChainId;
  address?: string | null;
  extra: number;
}) {
  if (!address) {
    return <span className="text-fg-muted">—</span>;
  }

  return (
    <span className="inline-flex items-baseline gap-1.5">
      <ChainAddressLink chainId={chainId} address={address} maxLength={16} />
      {extra > 0 ? <span className="text-xs tabular-nums text-fg-muted">+{extra}</span> : null}
    </span>
  );
}
