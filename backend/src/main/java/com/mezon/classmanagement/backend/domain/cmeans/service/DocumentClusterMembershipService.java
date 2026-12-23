package com.mezon.classmanagement.backend.domain.cmeans.service;

import com.mezon.classmanagement.backend.domain.cmeans.dto.DocumentEmbeddingList;
import com.mezon.classmanagement.backend.domain.cmeans.entity.DocumentClusterMembership;
import com.mezon.classmanagement.backend.domain.cmeans.entity.RecommendationCluster;
import com.mezon.classmanagement.backend.domain.cmeans.projection.DocumentClusterMembershipDetailProjection;
import com.mezon.classmanagement.backend.domain.cmeans.projection.DocumentClusterMembershipProjection;
import com.mezon.classmanagement.backend.domain.cmeans.repository.DocumentClusterMembershipRepository;
import com.mezon.classmanagement.backend.domain.document.entity.Document;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@RequiredArgsConstructor
@Service
public class DocumentClusterMembershipService {

	DocumentClusterMembershipRepository documentClusterMembershipRepository;

	private static final int SAVE_BATCH_SIZE = 1000;

	public void create(
			List<RecommendationCluster> savedClusters,
			int clusterCount,
			int documentCount,
			DocumentEmbeddingList documentEmbeddingList,
			double[][] memberships,
			int[] dominantCluster
	) {
		List<DocumentClusterMembership> membershipBatch =
				new ArrayList<>(SAVE_BATCH_SIZE);

		for (int i = 0; i < documentCount; i++) {
			Long documentId = documentEmbeddingList.idList().get(i);

			double[] membershipOfDocument = memberships[i];
			int dominant = dominantCluster[i];

			if (dominant < 0 || dominant >= clusterCount) {
				throw new IllegalStateException(
						"Dominant cluster không hợp lệ cho documentId: "
								+ documentId
				);
			}

			for (int clusterIndex = 0;
			     clusterIndex < clusterCount;
			     clusterIndex++) {

				double membership = membershipOfDocument[clusterIndex];

				if (!Double.isFinite(membership)
						|| membership < 0.0
						|| membership > 1.0) {
					throw new IllegalStateException(
							"Membership không hợp lệ, documentId: "
									+ documentId
					);
				}

				DocumentClusterMembership item =
						DocumentClusterMembership.builder()
								.document(Document.builder().id(documentId).build())
								.cluster(
										RecommendationCluster.builder().id(savedClusters.get(clusterIndex).getId()).build()
								)
								.membership(membership)
								.build();

				membershipBatch.add(item);

				// Lưu theo từng lô để hạn chế bộ nhớ sử dụng
				if (membershipBatch.size() >= SAVE_BATCH_SIZE) {
					documentClusterMembershipRepository
							.saveAll(membershipBatch);

					membershipBatch.clear();
				}
			}
		}

		// Lưu các bản ghi còn lại
		if (!membershipBatch.isEmpty()) {
			documentClusterMembershipRepository.saveAll(membershipBatch);
		}
	}

	@Transactional(readOnly = true)
	public List<DocumentClusterMembershipProjection> findMemberships(Long modelId, List<Long> documentIds) {
		List<DocumentClusterMembershipProjection> result = new ArrayList<>();
		for (int start = 0; start < documentIds.size(); start += 1000) {
			List<Long> batch = documentIds.subList(start, Math.min(start + 1000, documentIds.size()));
			result.addAll(documentClusterMembershipRepository.findMemberships(modelId, batch));
		}
		return result;
	}

	@Transactional(readOnly = true)
	public List<DocumentClusterMembershipDetailProjection> find10BestDocument(Long clusterId) {
		return documentClusterMembershipRepository
				.findTopByCluster_IdOrderByMembershipDesc(clusterId, PageRequest.of(0, 10));
	}

	@Transactional(readOnly = true)
	public List<DocumentClusterMembershipDetailProjection> find10BestPublicDocument(Long clusterId) {
		return documentClusterMembershipRepository
				.findByClusterAndClassNotPrivate(
						clusterId,
						PageRequest.of(0, 10)
				);
	}

	@Transactional(readOnly = true)
	public List<DocumentClusterMembershipProjection> getMembershipOfDocumentWithEachCluster(
			Long latestModelId,
			Long documentId
	) {
		return documentClusterMembershipRepository
				.getDocumentClusterMembership(
						latestModelId,
						documentId
				);
	}

}